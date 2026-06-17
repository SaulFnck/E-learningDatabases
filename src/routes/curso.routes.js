import { Router } from "express";
import {
  listarCursos,
  obtenerDetalleCurso,
  crearCurso,
} from "../controllers/curso.controller.js";
import {
  inscribirAlumno,
  obtenerProgresoCurso,
  marcarVideoCompletado,
} from "../controllers/inscripcion.controller.js";

const router = Router();

/**
 * @route   GET /api/cursos
 * @desc    R1: Listar el catálogo global de cursos con estatus publicado
 * @access  Público
 */
router.get("/", listarCursos);

/**
 * @route   POST /api/cursos
 * @desc    W2: Crear un nuevo curso (con su temario embebido en el Modelo B)
 * @access  Privado / Profesor - Administrador
 */
router.post("/", crearCurso);

/**
 * @route   GET /api/cursos/:id/detalle
 * @desc    R2: Consultar la estructura completa de un curso (módulos, videos y quizzes)
 * @access  Privado / Usuario Autenticado
 */
router.get("/:id/detalle", obtenerDetalleCurso);

/**
 * @route   POST /api/cursos/:id/inscribir
 * @desc    W3: Procesar la inscripción/suscripción de un alumno a un curso específico
 * @access  Privado / Estudiante
 */
router.post("/:id/inscribir", inscribirAlumno);

/**
 * @route   GET /api/cursos/:id/progreso
 * @desc    R4: Consultar el avance académico detallado de un estudiante en un curso
 * @access  Privado / Estudiante - Profesor
 */
router.get("/:id/progreso", obtenerProgresoCurso);

/**
 * @route   PATCH /api/cursos/:id/progreso-video
 * @desc    W5: Marcar una lección de video específica del curso como completada
 * @access  Privado / Estudiante
 */
router.patch("/:id/progreso-video", marcarVideoCompletado);

export default router;
