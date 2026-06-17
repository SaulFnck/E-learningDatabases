import mongoose from "mongoose";

// Subdocumento para registrar el progreso histórico de los exámenes sin hacer joins
const intentoQuizSchema = new mongoose.Schema(
  {
    modulo_id: { type: String, required: true },
    intentoNumero: { type: Number, required: true },
    calificacionObtenida: { type: Number, required: true },
    aprobado: { type: Boolean, required: true },
    fechaIntento: { type: Date, default: Date.now },
  },
  { _id: false },
);

const inscripcionSchema = new mongoose.Schema(
  {
    usuario_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserB",
      required: true,
    },
    curso_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CursoB",
      required: true,
    },
    fechaInscripcion: { type: Date, default: Date.now },
    estadoSuscripcion: { type: String, default: "activa" },
    progreso: {
      videosVistos: { type: [String], default: [] }, // Arreglo de IDs lógicos de módulos tipo video
      intentosQuizzes: [intentoQuizSchema], // Embedding del historial de evaluaciones
    },
  },
  { timestamps: true },
);

export default mongoose.model(
  "InscripcionB",
  inscripcionSchema,
  "inscripciones_opt",
);
