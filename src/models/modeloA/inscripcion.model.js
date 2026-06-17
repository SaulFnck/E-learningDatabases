import mongoose from "mongoose";

const inscripcionSchema = new mongoose.Schema(
  {
    estudiante_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserA",
      required: true,
    },
    curso_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CursoA",
      required: true,
    },
    fechaInscripcion: { type: Date, default: Date.now },
    estado: { type: String, default: "activo" },
    porcentajeCompletado: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export default mongoose.model(
  "InscripcionA",
  inscripcionSchema,
  "inscripciones",
);
