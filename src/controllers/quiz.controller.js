import { performance } from "perf_hooks";
import dotenv from "dotenv";
dotenv.config();

const entorno = process.env.ENTORNO_OPERATIVO || "A";
const QuizA =
  entorno === "A"
    ? (await import("../models/modeloA/quiz.model.js")).default
    : null;
const CursoB =
  entorno === "B"
    ? (await import("../models/modeloB/curso.model.js")).default
    : null;

// R5: GET /api/quizzes/:id/reglas
export const obtenerReglasQuiz = async (req, res) => {
  try {
    const { id } = req.params; // ID del módulo o del quiz

    const tInicio = performance.now();
    let reglas;

    if (entorno === "B") {
      // MODELO B: Proyectar únicamente el elemento anidado dentro del arreglo de módulos
      const curso = await CursoB.findOne(
        { "modulos.modulo_id": id },
        { "modulos.$": 1 },
      ).lean();

      if (!curso || curso.modulos.length === 0)
        throw new Error("Quiz no encontrado en el temario");
      reglas = curso.modulos[0].quizDetalle;
    } else {
      // MODELO A: Búsqueda directa por ID en colección separada
      reglas = await QuizA.findOne({ modulo_id: id }).lean();
    }
    const tFin = performance.now();

    res
      .status(200)
      .json({ success: true, latenciaMs: tFin - tInicio, data: reglas });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};
