import { performance } from "perf_hooks";
import dotenv from "dotenv";
dotenv.config();

const entorno = process.env.ENTORNO_OPERATIVO || "A";
const Inscripcion =
  entorno === "B"
    ? (await import("../models/modeloB/inscripcion.model.js")).default
    : (await import("../models/modeloA/inscripcion.model.js")).default;
const UserA =
  entorno === "A"
    ? (await import("../models/modeloA/user.model.js")).default
    : null;

// W3: POST /api/cursos/:id/inscribir
export const inscribirAlumno = async (req, res) => {
  try {
    const { usuario_id } = req.body;
    const curso_id = req.params.id;

    const tInicio = performance.now();
    let nuevaInscripcion;

    if (entorno === "B") {
      nuevaInscripcion = await Inscripcion.create({ usuario_id, curso_id });
    } else {
      nuevaInscripcion = await Inscripcion.create({
        estudiante_id: usuario_id,
        curso_id,
      });
    }
    const tFin = performance.now();

    res
      .status(201)
      .json({
        success: true,
        latenciaMs: tFin - tInicio,
        data: nuevaInscripcion,
      });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// R4: GET /api/cursos/:id/progreso?usuario_id=XYZ
export const obtenerProgresoCurso = async (req, res) => {
  try {
    const curso_id = req.params.id;
    const { usuario_id } = req.query;

    const tInicio = performance.now();
    let progresoData;

    if (entorno === "B") {
      const inscripcion = await Inscripcion.findOne({
        curso_id,
        usuario_id,
      }).lean();
      progresoData = inscripcion ? inscripcion.progreso : null;
    } else {
      // MODELO A: Cruzar datos de porcentaje y perfil de usuario
      const inscripcion = await Inscripcion.findOne({
        curso_id,
        estudiante_id: usuario_id,
      }).lean();
      const usuario = await UserA.findById(usuario_id)
        .select("quizzesRealizados")
        .lean();
      progresoData = {
        porcentajeGeneral: inscripcion ? inscripcion.porcentajeCompletado : 0,
        quizzesGlobalesCompletados: usuario ? usuario.quizzesRealizados : [],
      };
    }
    const tFin = performance.now();

    res
      .status(200)
      .json({ success: true, latenciaMs: tFin - tInicio, data: progresoData });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// W4: POST /api/quizzes/:id/intento
export const registrarIntentoQuiz = async (req, res) => {
  try {
    const modulo_id = req.params.id;
    const {
      usuario_id,
      curso_id,
      calificacionObtenida,
      aprobado,
      intentoNumero,
    } = req.body;

    const tInicio = performance.now();
    let resultado;

    if (entorno === "B") {
      resultado = await Inscripcion.findOneAndUpdate(
        { curso_id, usuario_id },
        {
          $push: {
            "progreso.intentosQuizzes": {
              modulo_id,
              intentoNumero,
              calificacionObtenida,
              aprobado,
            },
          },
        },
        { new: true },
      );
    } else {
      // MODELO A: Simular registro guardando el quiz como finalizado en el perfil
      if (aprobado) {
        await UserA.findByIdAndUpdate(usuario_id, {
          $addToSet: { quizzesRealizados: modulo_id },
        });
      }
      resultado = { status: "Intento registrado en estructura tradicional" };
    }
    const tFin = performance.now();

    res
      .status(200)
      .json({ success: true, latenciaMs: tFin - tInicio, data: resultado });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// W5: PATCH /api/cursos/:id/progreso-video
export const marcarVideoCompletado = async (req, res) => {
  try {
    const curso_id = req.params.id;
    const { usuario_id, modulo_id } = req.body;

    const tInicio = performance.now();
    let resultado;

    if (entorno === "B") {
      resultado = await Inscripcion.findOneAndUpdate(
        { curso_id, usuario_id },
        { $addToSet: { "progreso.videosVistos": modulo_id } },
        { new: true },
      );
    } else {
      // MODELO A: Incremento genérico relacional
      resultado = await Inscripcion.findOneAndUpdate(
        { curso_id, estudiante_id: usuario_id },
        { $inc: { porcentajeCompletado: 5 } },
        { new: true },
      );
    }
    const tFin = performance.now();

    res
      .status(200)
      .json({ success: true, latenciaMs: tFin - tInicio, data: resultado });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};
