import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  correo: { type: String, required: true, unique: true },
  tipo: { type: String, required: true, enum: ['estudiante', 'profesor', 'administrador'] }
}, { timestamps: true });

export default mongoose.model('UserA', userSchema, 'usuarios');