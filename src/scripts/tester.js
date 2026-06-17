import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const resultadosPath = path.join(__dirname, "../../resultados");

if (!fs.existsSync(resultadosPath)) {
  fs.mkdirSync(resultadosPath);
}

const csvFile = path.join(resultadosPath, "latencias_resultados.csv");
if (!fs.existsSync(csvFile)) {
  fs.writeFileSync(csvFile, "Modelo,Volumen,Endpoint,Iteracion,Latencia_ms\n");
}

const ITERACIONES = 35;
const API_URL = "http://localhost:3000/api";
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const registrarLatencia = (modelo, volumen, endpoint, iteracion, latencia) => {
  const linea = `${modelo},${volumen},${endpoint},${iteracion},${latencia}\n`;
  fs.appendFileSync(csvFile, linea);
};

const ejecutarPrueba = async (
  modelo,
  volumen,
  nombreEndpoint,
  url,
  metodo = "GET",
  body = null,
) => {
  console.log(`\nProbando [${nombreEndpoint}] - ${metodo} ${url}`);

  for (let i = 1; i <= ITERACIONES; i++) {
    try {
      // Si es un POST de creación, hacemos los datos dinámicos para evitar colisiones
      let bodyActual = body;
      if (body && nombreEndpoint === "W1")
        bodyActual = { ...body, correo: `test_${Date.now()}_${i}@test.com` };

      const start = performance.now();

      const opciones = {
        method: metodo,
        headers: { "Content-Type": "application/json" },
      };
      if (bodyActual) opciones.body = JSON.stringify(bodyActual);

      const respuesta = await fetch(url, opciones);
      const data = await respuesta.json();

      const end = performance.now();

      // Tomamos la latencia pura de base de datos si el backend la manda, sino usamos la del ciclo completo
      const latenciaFinal = data.latenciaMs ? data.latenciaMs : end - start;

      registrarLatencia(
        modelo,
        volumen,
        nombreEndpoint,
        i,
        latenciaFinal.toFixed(4),
      );
      process.stdout.write(`.`);

      await sleep(20); // Pausa corta para no bloquear el Event Loop de Node
    } catch (error) {
      console.error(`✗ Error en la iteración ${i}:`, error.message);
    }
  }
  console.log(` ✓ Listo`);
};

// =========================================================
// FUNCIÓN DE PREPARACIÓN (Crea la data segura para probar)
// =========================================================
const prepararDatosDePrueba = async (modelo) => {
  console.log(`\nPreparando datos de anclaje para las pruebas...`);

  // 1. Crear un usuario de prueba
  const resUser = await fetch(`${API_URL}/usuarios`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      nombre: "Tester",
      correo: `tester_${Date.now()}@test.com`,
      tipo: "estudiante",
    }),
  });
  const dataUser = await resUser.json();

  if (!resUser.ok) {
    console.error("\n❌ EL BACKEND RECHAZÓ CREAR EL USUARIO. Detalles:");
    console.error(dataUser);
    process.exit(1);
  }

  // Extracción segura del ID
  const id_usuario = dataUser.data ? dataUser.data._id : dataUser._id;

  // 2. Crear un curso de prueba
  const resCurso = await fetch(`${API_URL}/cursos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      nombre: `Curso Test ${Date.now()}`,
      categoria: "QA",
      nivel: "Básico",
      creador: id_usuario,
      modulos: [
        {
          modulo_id: "MOD-TEST",
          titulo: "Video Test",
          tipo: "video",
          orden: 1,
          contenido: "url",
        },
        {
          modulo_id: "QUIZ-TEST",
          titulo: "Quiz Test",
          tipo: "quiz",
          orden: 2,
          contenido: "req",
          quizDetalle: { tiempoLimite: "10 min", porcentajePase: "80" },
        },
      ],
    }),
  });
  const dataCurso = await resCurso.json();

  if (!resCurso.ok) {
    console.error("\n❌ EL BACKEND RECHAZÓ CREAR EL CURSO. Detalles:");
    console.error(dataCurso);
    process.exit(1);
  }

  // 3. Extraer IDs precisos dependiendo del Modelo (A o B)
  const id_curso =
    modelo === "B"
      ? dataCurso.data
        ? dataCurso.data._id
        : dataCurso._id
      : dataCurso.data
        ? dataCurso.data.curso._id
        : dataCurso.curso
          ? dataCurso.curso._id
          : dataCurso._id;

  let id_modulo_video = "MOD-TEST";
  let id_modulo_quiz = "QUIZ-TEST";

  if (modelo === "A" && dataCurso.data && dataCurso.data.modulos) {
    const modVideo = dataCurso.data.modulos.find((m) => m.tipo === "video");
    const modQuiz = dataCurso.data.modulos.find((m) => m.tipo === "quiz");
    id_modulo_video = modVideo ? modVideo._id : id_modulo_video;
    id_modulo_quiz = modQuiz ? modQuiz._id : id_modulo_quiz;
  }

  // 4. Inscribir al usuario
  await fetch(`${API_URL}/cursos/${id_curso}/inscribir`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ usuario_id: id_usuario }),
  });

  return { id_usuario, id_curso, id_modulo_video, id_modulo_quiz };
};

// =========================================================
// ORQUESTADOR PRINCIPAL
// =========================================================
const iniciarExperimento = async () => {
  // Leemos argumentos de la consola (Ej: node tester.js B 1000)
  const modeloActual = process.argv[2] || "A";
  const volumenActual = process.argv[3] || "1000";

  console.log(`=================================================`);
  console.log(
    `🚀 INICIANDO BATERÍA DE PRUEBAS | MODELO: ${modeloActual} | VOLUMEN: ${volumenActual}`,
  );
  console.log(`=================================================`);

  // Extraemos las variables seguras generadas por el setup
  const { id_usuario, id_curso, id_modulo_video, id_modulo_quiz } =
    await prepararDatosDePrueba(modeloActual);

  // --- EJECUCIÓN DE LECTURAS (R1 a R5) ---
  await ejecutarPrueba(
    modeloActual,
    volumenActual,
    "R1",
    `${API_URL}/cursos`,
    "GET",
  );
  await ejecutarPrueba(
    modeloActual,
    volumenActual,
    "R2",
    `${API_URL}/cursos/${id_curso}/detalle`,
    "GET",
  );
  await ejecutarPrueba(
    modeloActual,
    volumenActual,
    "R3",
    `${API_URL}/usuarios/${id_usuario}/inscripciones`,
    "GET",
  );
  await ejecutarPrueba(
    modeloActual,
    volumenActual,
    "R4",
    `${API_URL}/cursos/${id_curso}/progreso?usuario_id=${id_usuario}`,
    "GET",
  );
  await ejecutarPrueba(
    modeloActual,
    volumenActual,
    "R5",
    `${API_URL}/quizzes/${id_modulo_quiz}/reglas`,
    "GET",
  );

  // --- EJECUCIÓN DE ESCRITURAS (W1 a W5) ---
  await ejecutarPrueba(
    modeloActual,
    volumenActual,
    "W1",
    `${API_URL}/usuarios`,
    "POST",
    {
      nombre: "Usuario Test",
      tipo: "estudiante", // El correo se inyecta dinámico arriba para evitar error unique
    },
  );

  await ejecutarPrueba(
    modeloActual,
    volumenActual,
    "W2",
    `${API_URL}/cursos`,
    "POST",
    {
      nombre: "Curso Masivo",
      categoria: "Tech",
      nivel: "Alto",
      creador: id_usuario,
      modulos: [],
    },
  );

  await ejecutarPrueba(
    modeloActual,
    volumenActual,
    "W3",
    `${API_URL}/cursos/${id_curso}/inscribir`,
    "POST",
    {
      usuario_id: id_usuario,
    },
  );

  await ejecutarPrueba(
    modeloActual,
    volumenActual,
    "W4",
    `${API_URL}/quizzes/${id_modulo_quiz}/intento`,
    "POST",
    {
      usuario_id: id_usuario,
      curso_id: id_curso,
      intentoNumero: 1,
      calificacionObtenida: 85,
      aprobado: true,
    },
  );

  await ejecutarPrueba(
    modeloActual,
    volumenActual,
    "W5",
    `${API_URL}/cursos/${id_curso}/progreso-video`,
    "PATCH",
    {
      usuario_id: id_usuario,
      modulo_id: id_modulo_video,
    },
  );

  console.log(`\n✅ PRUEBAS FINALIZADAS.`);
  console.log(
    `📊 Puedes ver tus datos en: ./resultados/latencias_resultados.csv`,
  );
};

iniciarExperimento();
