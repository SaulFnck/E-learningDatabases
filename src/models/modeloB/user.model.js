import mongoose from "mongoose";

// El usuario se mantiene simple y ligero para la autenticación
const userSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true },
    correo: { type: String, required: true, unique: true },
    tipo: {
      type: String,
      required: true,
      enum: ["estudiante", "profesor", "administrador"],
    },
  },
  { timestamps: true },
);

export default mongoose.model("UserB", userSchema, "usuarios_opt");
