import express from "express";
import cors from "cors";
import { conectarDB } from "./config/db.js";

// Importación de enrutadores modulares
import rutasUsuarios from "./routes/user.routes.js";
import rutasCursos from "./routes/curso.routes.js";
import rutasQuizzes from "./routes/quiz.routes.js";

const app = express();
const PORT = process.env.PORT || 3000;

// Inicializar conexión dinámica a MongoDB Atlas
conectarDB();

// Middlewares globales
app.use(cors());
app.use(express.json());

// Registro formal de enrutadores en la API
app.use("/api/usuarios", rutasUsuarios);
app.use("/api/cursos", rutasCursos);
app.use("/api/quizzes", rutasQuizzes);

// Manejo de errores de rutas no mapeadas (404)
app.use((req, res) => {
  res
    .status(404)
    .json({
      success: false,
      message: "El recurso solicitado no existe en este servidor.",
    });
});

app.listen(PORT, () => {
  console.log(`✓ Servidor REST API listo y escuchando en el puerto ${PORT}`);
});
