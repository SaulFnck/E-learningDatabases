import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const csvFile = path.join(
  __dirname,
  "../../resultados/latencias_resultados.csv",
);
const outputFile = path.join(
  __dirname,
  "../../resultados/matrices_iteraciones_completas.md",
);

const generarTodasLasMatrices = () => {
  const contenido = fs.readFileSync(csvFile, "utf-8");
  // Omitir cabecera y limpiar líneas vacías
  const lineas = contenido.trim().split("\n").slice(1);

  // Crear la mega-estructura para organizar todos los datos
  // matriz[modelo][volumen][iteracion][endpoint] = latencia
  const matriz = {
    A: { 1000: {}, 10000: {}, 100000: {} },
    B: { 1000: {}, 10000: {}, 100000: {} },
  };

  const modelos = ["A", "B"];
  const volumenes = [1000, 10000, 100000];
  const endpoints = [
    "R1",
    "R2",
    "R3",
    "R4",
    "R5",
    "W1",
    "W2",
    "W3",
    "W4",
    "W5",
  ];

  // Inicializar las 35 filas para cada combinación
  for (const m of modelos) {
    for (const v of volumenes) {
      for (let i = 1; i <= 35; i++) {
        matriz[m][v][i] = {};
      }
    }
  }

  // Llenar los datos recorriendo el CSV una sola vez
  for (const linea of lineas) {
    const [modelo, volumen, endpoint, iteracion, latencia] = linea.split(",");

    if (latencia && matriz[modelo] && matriz[modelo][parseInt(volumen)]) {
      matriz[modelo][parseInt(volumen)][parseInt(iteracion)][endpoint] =
        parseFloat(latencia).toFixed(2);
    }
  }

  // Ensamblar el documento Markdown gigante
  let md = "# Matrices de Iteraciones Completas - Todos los Escenarios\n\n";

  for (const m of modelos) {
    for (const v of volumenes) {
      const nombreModelo =
        m === "A"
          ? "A (Relacional / 5 Colecciones)"
          : "B (Optimizado / Embebido)";
      md += `## Modelo ${nombreModelo} - Volumen: ${v.toLocaleString("en-US")} Documentos\n\n`;
      md +=
        "| N. Iteración | R1 (ms) | R2 (ms) | R3 (ms) | R4 (ms) | R5 (ms) | W1 (ms) | W2 (ms) | W3 (ms) | W4 (ms) | W5 (ms) |\n";
      md +=
        "| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |\n";

      for (let i = 1; i <= 35; i++) {
        const r = matriz[m][v][i];
        md += `| **${i}** `;
        for (const ep of endpoints) {
          md += `| ${r[ep] || "-"} `;
        }
        md += "|\n";
      }
      md += "\n---\n\n";
    }
  }

  // Guardar el archivo final
  fs.writeFileSync(outputFile, md);
  console.log(`\n========================================================`);
  console.log(`✅ ¡ÉXITO! Las 6 matrices de iteraciones fueron generadas.`);
  console.log(
    `📄 Puedes abrir tu archivo en: ./resultados/matrices_iteraciones_completas.md`,
  );
  console.log(`========================================================\n`);
};

generarTodasLasMatrices();
