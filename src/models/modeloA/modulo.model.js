import mongoose from "mongoose";

const moduloSchema = new mongoose.Schema(
  {
    titulo: { type: String, required: true },
    tipo: { type: String, required: true, enum: ["video", "quiz"] },
    orden: { type: String, required: true },
    estado: { type: String, default: "activo" },
    contenido: { type: String, required: true },
    curso_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CursoA",
      required: true,
    },
  },
  { timestamps: true },
);

export default mongoose.model("ModuloA", moduloSchema, "modulos");
