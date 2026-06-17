import mongoose from "mongoose";

const cursoSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true },
    categoria: { type: String, required: true },
    nivel: { type: String, required: true },
    status: { type: String, default: "publicado" },
    creador: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserA",
      required: true,
    },
  },
  { timestamps: true },
);

export default mongoose.model("CursoA", cursoSchema, "cursos");
