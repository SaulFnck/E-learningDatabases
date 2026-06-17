import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const mongoURI = process.env.MONGO_URI_MODELO_B;

export const conectarDB = async () => {
  try {
    const conexion = await mongoose.createConnection(mongoURI);

    console.log(`Conectado a MongoDB | Entorno: MODELO B`);
  } catch (error) {
    console.error(`Error de conexión a MongoDB: ${error.message}`);
    process.exit(1);
  }
};
