import mongoose from "mongoose";

const quizSchema = new mongoose.Schema(
  {
    titulo: { type: String, required: true },
    tiempoLimite: { type: String, required: true }, // Ej: "30 min"
    porcentajePase: { type: String, required: true }, // Ej: "80%"
    estado: { type: String, default: "activo" },
    modulo_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ModuloA",
      required: true,
    },
  },
  { timestamps: true },
);

export default mongoose.model("QuizA", quizSchema, "quizzes");
