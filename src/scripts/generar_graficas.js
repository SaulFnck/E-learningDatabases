import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const resultadosPath = path.join(__dirname, "../../resultados");

if (!fs.existsSync(resultadosPath)) {
  fs.mkdirSync(resultadosPath);
}

// 1. Datos de Lectura (R1-R5) CON ÍNDICES
const endpointsLectura = ['R1', 'R2', 'R3', 'R4', 'R5'];
const mediaLecturaA = [3537, 396, 232, 207, 168];
const mediaLecturaB = [3840, 168, 294, 113, 266];
const p95LecturaA = [4011, 785, 463, 351, 308];
const p95LecturaB = [8371, 390, 545, 298, 494];

// 2. Datos de Escritura (W1-W5) a 100k registros (W5 CON ÍNDICES)
const endpointsEscritura = ['W1', 'W2', 'W3', 'W4', 'W5'];
const mediaEscrituraA = [98, 111, 95, 116, 111];
const mediaEscrituraB = [119, 95, 120, 203, 98];
const p95EscrituraA = [113, 267, 109, 281, 205];
const p95EscrituraB = [281, 103, 282, 383, 110];

// Función constructora
const generarUrlGrafica = (titulo, labels, dataA, dataB) => {
  const chartConfig = {
    type: "bar",
    data: {
      labels: labels,
      datasets: [
        {
          label: "Modelo A (Relacional)",
          backgroundColor: "#3b82f6",
          data: dataA,
        },
        {
          label: "Modelo B (Optimizado)",
          backgroundColor: "#ef4444",
          data: dataB,
        },
      ],
    },
    options: {
      title: { display: true, text: titulo, fontSize: 18 },
    },
  };
  return `https://quickchart.io/chart?w=700&h=400&c=${encodeURIComponent(JSON.stringify(chartConfig))}`;
};

// Generación del archivo
const crearMarkdown = () => {
  const urlMediaR = generarUrlGrafica(
    "Media (ms) - Lecturas (100k)",
    endpointsLectura,
    mediaLecturaA,
    mediaLecturaB,
  );
  const urlP95R = generarUrlGrafica(
    "P95 (ms) - Lecturas (100k)",
    endpointsLectura,
    p95LecturaA,
    p95LecturaB,
  );

  const urlMediaW = generarUrlGrafica(
    "Media (ms) - Escrituras (100k)",
    endpointsEscritura,
    mediaEscrituraA,
    mediaEscrituraB,
  );
  const urlP95W = generarUrlGrafica(
    "P95 (ms) - Escrituras (100k)",
    endpointsEscritura,
    p95EscrituraA,
    p95EscrituraB,
  );

  const contenidoMD = `
# Gráficas de Resultados (100,000 Registros)

### Operaciones de Lectura (Consultas)
![Media Lecturas](${urlMediaR})
![P95 Lecturas](${urlP95R})

---

### Operaciones de Escritura (Modificaciones)
![Media Escrituras](${urlMediaW})
![P95 Escrituras](${urlP95W})
  `;

  const mdFile = path.join(resultadosPath, "graficas_comparativas.md");
  fs.writeFileSync(mdFile, contenidoMD.trim());
  console.log(`✅ Archivo Markdown con 4 gráficas generado en: ${mdFile}`);
};

crearMarkdown();
