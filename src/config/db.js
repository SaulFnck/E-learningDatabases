import mongoose from "mongoose"
import dotenv from "dotenv"

dotenv.config();

const entorno = process.env.ENTORNO_OPERATIVO || 'A';
const mongoURI = entorno === 'B' ? process.env.MONGO_URI_MODELO_B : process.env.MONGO_URI_MODELO_A;

export const conectarDB = async () => {
  try {
    const conexion = await mongoose.connect(mongoURI);
    console.log(`Conectado a MongoDB | Entorno: MODELO ${entorno} | BD: ${conexion.connection.name}`);
  } catch (error) {
    console.error(`Error de conexión a MongoDB: ${error.message}`);
    process.exit(1);
  }
};