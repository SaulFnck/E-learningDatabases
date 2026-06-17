import { Router } from "express";
import { obtenerReglasQuiz } from "../controllers/quiz.controller.js";
import { registrarIntentoQuiz } from "../controllers/inscripcion.controller.js";

const router = Router();

/**
 * @route   GET /api/quizzes/:id/reglas
 * @desc    R5: Cargar las reglas y configuración de un quiz (tiempo límite, % pase) antes de iniciarlo
 * @access  Privado / Estudiante
 */
router.get("/:id/reglas", obtenerReglasQuiz);

/**
 * @route   POST /api/quizzes/:id/intento
 * @desc    W4: Registrar el resultado e historial de un intento de examen ejecutado por el alumno
 * @access  Privado / Estudiante
 */
router.post("/:id/intento", registrarIntentoQuiz);

export default router;
