import { Router } from 'express';
import { registrarUsuario, obtenerInscripcionesUsuario } from '../controllers/user.controller.js';

const router = Router();

/**
 * @route   POST /api/usuarios
 * @desc    W1: Registrar un nuevo usuario (estudiante, profesor o administrador)
 * @access  Público
 */
router.post('/', registrarUsuario);

/**
 * @route   GET /api/usuarios/:id/inscripciones
 * @desc    R3: Consultar las inscripciones y suscripciones activas de un estudiante
 * @access  Privado / Estudiante
 */
router.get('/:id/inscripciones', obtenerInscripcionesUsuario);

export default router;