import { performance } from "perf_hooks";
import dotenv from "dotenv";
dotenv.config();

const entorno = process.env.ENTORNO_OPERATIVO || "A";
const Curso =
  entorno === "B"
    ? (await import("../models/modeloB/curso.model.js")).default
    : (await import("../models/modeloA/curso.model.js")).default;
const Modulo =
  entorno === "A"
    ? (await import("../models/modeloA/modulo.model.js")).default
    : null;
const Quiz =
  entorno === "A"
    ? (await import("../models/modeloA/quiz.model.js")).default
    : null;

// R1: GET /api/cursos
export const listarCursos = async (req, res) => {
  try {
    const tInicio = performance.now();
    const cursos = await Curso.find({ status: "publicado" })
      .select("nombre categoria nivel")
      .lean();
    const tFin = performance.now();

    res
      .status(200)
      .json({ success: true, latenciaMs: tFin - tInicio, data: cursos });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// R2: GET /api/cursos/:id/detalle
export const obtenerDetalleCurso = async (req, res) => {
  try {
    const { id } = req.params;
    const tInicio = performance.now();
    let resultado;

    if (entorno === "B") {
      // MODELO B: Una sola lectura obtiene el curso, módulos y reglas de quizzes
      resultado = await Curso.findById(id).lean();
    } else {
      // MODELO A: Múltiples lecturas lógicas (o aggregate) para armar el documento
      const curso = await Curso.findById(id).lean();
      if (!curso) throw new Error("Curso no encontrado");

      const modulos = await Modulo.find({ curso_id: id }).lean();
      const moduloIds = modulos.map((m) => m._id);
      const quizzes = await Quiz.find({ modulo_id: { $in: moduloIds } }).lean();

      // Ensamblar la respuesta estructurada
      resultado = {
        ...curso,
        modulos: modulos.map((mod) => {
          const quizAsociado = quizzes.find(
            (q) => String(q.modulo_id) === String(mod._id),
          );
          return { ...mod, quizDetalle: quizAsociado || null };
        }),
      };
    }
    const tFin = performance.now();

    res
      .status(200)
      .json({ success: true, latenciaMs: tFin - tInicio, data: resultado });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// W2: POST /api/cursos
export const crearCurso = async (req, res) => {
  try {
    const { nombre, categoria, nivel, status, creador, modulos } = req.body;
    const tInicio = performance.now();
    let dataGuardada;

    if (entorno === "B") {
      const nuevoCurso = new Curso({
        nombre,
        categoria,
        nivel,
        status,
        creador,
        modulos,
      });
      dataGuardada = await nuevoCurso.save();
    } else {
      const nuevoCurso = await Curso.create({
        nombre,
        categoria,
        nivel,
        status,
        creador,
      });

      const modulosInsertados = [];
      if (modulos && modulos.length > 0) {
        for (const mod of modulos) {
          const nuevoModulo = await Modulo.create({
            titulo: mod.titulo,
            tipo: mod.tipo,
            orden: mod.orden,
            contenido: mod.contenido,
            curso_id: nuevoCurso._id,
          });

          if (mod.tipo === "quiz" && mod.quizDetalle) {
            await Quiz.create({
              titulo: `Evaluación: ${mod.titulo}`,
              tiempoLimite: mod.quizDetalle.tiempoLimite,
              porcentajePase: mod.quizDetalle.porcentajePase,
              modulo_id: nuevoModulo._id,
            });
          }
          modulosInsertados.push(nuevoModulo);
        }
      }
      dataGuardada = { curso: nuevoCurso, modulos: modulosInsertados };
    }
    const tFin = performance.now();

    res
      .status(201)
      .json({ success: true, latenciaMs: tFin - tInicio, data: dataGuardada });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};
