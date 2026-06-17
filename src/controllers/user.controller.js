import { performance } from 'perf_hooks';
import dotenv from 'dotenv';
dotenv.config();

//Definir modelo
const entorno = process.env.ENTORNO_OPERATIVO || 'A';
const User = entorno === 'B' 
  ? (await import('../models/modeloB/user.model.js')).default 
  : (await import('../models/modeloA/user.model.js')).default;
const Inscripcion = entorno === 'B' 
  ? (await import('../models/modeloB/inscripcion.model.js')).default 
  : (await import('../models/modeloA/inscripcion.model.js')).default;

// W1: POST /api/usuarios
export const registrarUsuario = async (req, res) => {
  try {
    const { nombre, correo, tipo } = req.body;
    
    //Medir performance 
    const tInicio = performance.now();

    const nuevoUsuario = new User({ nombre, correo, tipo });
    const usuarioGuardado = await nuevoUsuario.save();

    //Fin de medicion
    const tFin = performance.now();

    res.status(201).json({ 
      success: true, 
      latenciaMs: tFin - tInicio,
      data: usuarioGuardado 
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// R3: GET /api/usuarios/:id/inscripciones
export const obtenerInscripcionesUsuario = async (req, res) => {
  try {
    const { id } = req.params;

    const tInicio = performance.now();
    let inscripciones;

    if (entorno === 'B') {
      // MODELO B: Consulta directa con población simple
      inscripciones = await Inscripcion.find({ usuario_id: id })
        .populate('curso_id', 'nombre categoria nivel status')
        .lean();
    } else {
      // MODELO A: Consulta en tabla intermedia
      inscripciones = await Inscripcion.find({ estudiante_id: id })
        .populate('curso_id', 'nombre categoria nivel status')
        .lean();
    }
    const tFin = performance.now();

    res.status(200).json({
      success: true,
      latenciaMs: tFin - tInicio,
      data: inscripciones
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};