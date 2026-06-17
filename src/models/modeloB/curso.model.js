import mongoose from 'mongoose';

const quizDetalleSchema = new mongoose.Schema({
  tiempoLimite: { type: String, required: true },
  porcentajePase: { type: String, required: true }
}, { _id: false });

const moduloSchema = new mongoose.Schema({
  titulo: { type: String, required: true },
  tipo: { type: String, required: true, enum: ['video', 'quiz'] },
  orden: { type: String, required: true },
  contenido: { type: String, required: true },
  quizDetalle: quizDetalleSchema
});

const cursoSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  categoria: { type: String, required: true },
  nivel: { type: String, required: true },
  status: { type: String, default: 'publicado' },
  creador: { type: mongoose.Schema.Types.ObjectId, ref: 'UserB', required: true },
  modulos: [moduloSchema] // Todo anidado
}, { timestamps: true });

export default mongoose.model('CursoB', cursoSchema, 'cursos_opt');