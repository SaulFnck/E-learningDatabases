import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { performance } from 'perf_hooks';

dotenv.config();

const entorno = process.env.ENTORNO_OPERATIVO || 'A';
const mongoURI = entorno === 'B' ? process.env.MONGO_URI_MODELO_B : process.env.MONGO_URI_MODELO_A;

// Importar modelos dinámicamente
const User = entorno === 'B' ? (await import('../models/modeloB/user.model.js')).default : (await import('../models/modeloA/user.model.js')).default;
const Curso = entorno === 'B' ? (await import('../models/modeloB/curso.model.js')).default : (await import('../models/modeloA/curso.model.js')).default;
const Inscripcion = entorno === 'B' ? (await import('../models/modeloB/inscripcion.model.js')).default : (await import('../models/modeloA/inscripcion.model.js')).default;

// Modelos exclusivos del Modelo A
const ModuloA = entorno === 'A' ? (await import('../models/modeloA/modulo.model.js')).default : null;
const QuizA = entorno === 'A' ? (await import('../models/modeloA/quiz.model.js')).default : null;

// Obtener el volumen desde la consola 
const VOLUMEN_TOTAL = parseInt(process.argv[2]) || 1000;
const BATCH_SIZE = 1000;

const conectarYLimpiar = async () => {
  await mongoose.connect(mongoURI);
  console.log(`INICIANDO SEEDER MASIVO - MODELO ${entorno} - ${VOLUMEN_TOTAL} REGISTROS`);
  console.log(`Base de datos: ${mongoose.connection.name}`);

  console.log('1. Limpiando colecciones anteriores...');
  await User.deleteMany({});
  await Curso.deleteMany({});
  await Inscripcion.deleteMany({});
  if (entorno === 'A') {
    await ModuloA.deleteMany({});
    await QuizA.deleteMany({});
  }
};

const generarDatosMasivos = async () => {
  const tInicio = performance.now();

  try {
    await conectarYLimpiar();

    let usuariosIds = [];
    let cursosIds = [];

    // ---------------------------------------------------------
    // FASE 1: Generar Usuarios
    // ---------------------------------------------------------
    console.log(`2. Generando ${VOLUMEN_TOTAL} usuarios...`);
    for (let i = 0; i < VOLUMEN_TOTAL; i += BATCH_SIZE) {
      const loteUsuarios = [];
      const limite = Math.min(i + BATCH_SIZE, VOLUMEN_TOTAL);
      
      for (let j = i; j < limite; j++) {
        loteUsuarios.push({
          nombre: `Usuario ${j}`,
          correo: `usuario${j}_${Date.now()}@test.com`,
          tipo: j % 10 === 0 ? 'profesor' : 'estudiante' // 1 de cada 10 es profesor
        });
      }
      
      const insertados = await User.insertMany(loteUsuarios);
      usuariosIds.push(...insertados.map(u => u._id));
      console.log(`   - Bloque de usuarios insertado (${limite}/${VOLUMEN_TOTAL})`);
    }

    // ---------------------------------------------------------
    // FASE 2: Generar Cursos (con Módulos y Quizzes)
    // ---------------------------------------------------------
    console.log(`3. Generando ${VOLUMEN_TOTAL} cursos...`);
    for (let i = 0; i < VOLUMEN_TOTAL; i += BATCH_SIZE) {
      const loteCursos = [];
      const loteModulosA = [];
      const loteQuizzesA = [];
      const limite = Math.min(i + BATCH_SIZE, VOLUMEN_TOTAL);

      for (let j = i; j < limite; j++) {
        const profesorAleatorio = usuariosIds[Math.floor(Math.random() * usuariosIds.length)];
        const _idCurso = new mongoose.Types.ObjectId();

        if (entorno === 'B') {
          // ESTRUCTURA B (Todo embebido)
          loteCursos.push({
            _id: _idCurso,
            nombre: `Curso de Tecnología ${j}`,
            categoria: 'Ingeniería',
            nivel: 'Intermedio',
            creador: profesorAleatorio,
            modulos: [
              { modulo_id: `MOD-${j}-1`, titulo: `Video Intro ${j}`, tipo: 'video', orden: "1", contenido: 'url_video' },
              { 
                modulo_id: `QUIZ-${j}-2`, titulo: `Examen ${j}`, tipo: 'quiz', orden: "2", contenido: 'instrucciones',
                quizDetalle: { tiempoLimite: '20 min', porcentajePase: '80' }
              }
            ]
          });
        } else {
          // ESTRUCTURA A (Separado relacionalmente)
          loteCursos.push({
            _id: _idCurso,
            nombre: `Curso de Tecnología ${j}`,
            categoria: 'Ingeniería',
            nivel: 'Intermedio',
            creador: profesorAleatorio
          });

          const _idModulo1 = new mongoose.Types.ObjectId();
          const _idModulo2 = new mongoose.Types.ObjectId();

          loteModulosA.push(
            { _id: _idModulo1, titulo: `Video Intro ${j}`, tipo: 'video', orden: "1", contenido: 'url', curso_id: _idCurso },
            { _id: _idModulo2, titulo: `Examen ${j}`, tipo: 'quiz', orden: "2", contenido: 'instrucciones', curso_id: _idCurso }
          );

          loteQuizzesA.push({
            titulo: `Examen ${j}`, tiempoLimite: '20 min', porcentajePase: '80', modulo_id: _idModulo2
          });
        }
      }

      const cursosInsertados = await Curso.insertMany(loteCursos);
      cursosIds.push(...cursosInsertados.map(c => c._id));

      if (entorno === 'A') {
        await ModuloA.insertMany(loteModulosA);
        await QuizA.insertMany(loteQuizzesA);
      }
      console.log(`   - Bloque de cursos estructurados insertado (${limite}/${VOLUMEN_TOTAL})`);
    }

    // ---------------------------------------------------------
    // FASE 3: Generar Inscripciones y Progreso
    // ---------------------------------------------------------
    console.log(`4. Generando ${VOLUMEN_TOTAL} inscripciones...`);
    for (let i = 0; i < VOLUMEN_TOTAL; i += BATCH_SIZE) {
      const loteInscripciones = [];
      const limite = Math.min(i + BATCH_SIZE, VOLUMEN_TOTAL);

      for (let j = i; j < limite; j++) {
        const alumnoAleatorio = usuariosIds[Math.floor(Math.random() * usuariosIds.length)];
        const cursoAleatorio = cursosIds[Math.floor(Math.random() * cursosIds.length)];

        if (entorno === 'B') {
          loteInscripciones.push({
            usuario_id: alumnoAleatorio,
            curso_id: cursoAleatorio,
            progreso: {
              videosVistos: [`MOD-${j}-1`],
              intentosQuizzes: [{ modulo_id: `QUIZ-${j}-2`, intentoNumero: 1, calificacionObtenida: 90, aprobado: true }]
            }
          });
        } else {
          loteInscripciones.push({
            estudiante_id: alumnoAleatorio,
            curso_id: cursoAleatorio,
            porcentajeCompletado: 50
          });
        }
      }
      await Inscripcion.insertMany(loteInscripciones);
      console.log(`   - Bloque de inscripciones insertado (${limite}/${VOLUMEN_TOTAL})`);
    }

    const tFin = performance.now();
    console.log(`\n✓ SEEDING COMPLETADO CON ÉXITO EN ${((tFin - tInicio) / 1000).toFixed(2)} SEGUNDOS.`);
    process.exit(0);

  } catch (error) {
    console.error('✗ Error crítico durante el Seeding:', error);
    process.exit(1);
  }
};

generarDatosMasivos();