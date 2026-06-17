import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const csvFile = path.join(__dirname, '../../resultados/latencias_resultados.csv');
const outputFile = path.join(__dirname, '../../resultados/tablas_seccion9.md');

// Leer y parsear el CSV
const leerDatos = () => {
  const contenido = fs.readFileSync(csvFile, 'utf-8');
  const lineas = contenido.trim().split('\n').slice(1); // Omitir cabecera
  const datos = [];

  for (const linea of lineas) {
    const [modelo, volumen, endpoint, iteracion, latencia] = linea.split(',');
    if (latencia) {
      datos.push({
        modelo,
        volumen: parseInt(volumen),
        endpoint,
        latencia: parseFloat(latencia)
      });
    }
  }
  return datos;
};

// Funciones Matemáticas
const calcularMedia = (arr) => arr.reduce((a, b) => a + b, 0) / arr.length;

const calcularMediana = (arr) => {
  const mid = Math.floor(arr.length / 2);
  return arr.length % 2 !== 0 ? arr[mid] : (arr[mid - 1] + arr[mid]) / 2;
};

const calcularDesviacion = (arr, media) => {
  const varianza = arr.reduce((sum, val) => sum + Math.pow(val - media, 2), 0) / arr.length;
  return Math.sqrt(varianza);
};

const calcularP95 = (arr) => {
  const index = Math.ceil(0.95 * arr.length) - 1;
  return arr[index];
};

const procesarEstadisticos = (latencias) => {
  latencias.sort((a, b) => a - b); // Ordenar de menor a mayor
  const media = calcularMedia(latencias);
  const mediana = calcularMediana(latencias);
  const stdDev = calcularDesviacion(latencias, media);
  const min = latencias[0];
  const max = latencias[latencias.length - 1];
  const p95 = calcularP95(latencias);
  const cv = (stdDev / media) * 100;

  return {
    Media: media.toFixed(2),
    Mediana: mediana.toFixed(2),
    StdDev: stdDev.toFixed(2),
    Min: min.toFixed(2),
    Max: max.toFixed(2),
    P95: p95.toFixed(2),
    CV: cv.toFixed(2) + '%'
  };
};

// Agrupar y generar Tablas para la Sección 9
const generarTablasMarkdown = () => {
  const datos = leerDatos();
  const resumen = {};

  // Agrupar datos por Volumen -> Endpoint -> Modelo
  for (const d of datos) {
    if (!resumen[d.volumen]) resumen[d.volumen] = {};
    if (!resumen[d.volumen][d.endpoint]) resumen[d.volumen][d.endpoint] = { A: [], B: [] };
    resumen[d.volumen][d.endpoint][d.modelo].push(d.latencia);
  }

  let markdownOutput = '# Resultados de Latencia - Sección 9\n\n';

  const volumenes = [1000, 10000, 100000];
  const endpoints = ['R1', 'R2', 'R3', 'R4', 'R5', 'W1', 'W2', 'W3', 'W4', 'W5'];

  for (const vol of volumenes) {
    if (!resumen[vol]) continue;
    
    markdownOutput += `## Volumen de Datos: ${vol} Registros\n\n`;
    
    for (const ep of endpoints) {
      if (!resumen[vol][ep]) continue;

      const latenciasA = resumen[vol][ep]['A'];
      const latenciasB = resumen[vol][ep]['B'];

      if (latenciasA.length > 0 && latenciasB.length > 0) {
        const statsA = procesarEstadisticos(latenciasA);
        const statsB = procesarEstadisticos(latenciasB);

        markdownOutput += `### Endpoint ${ep}\n`;
        markdownOutput += `| Métrica | Modelo A (Relacional) | Modelo B (Optimizado) |\n`;
        markdownOutput += `| :--- | :--- | :--- |\n`;
        markdownOutput += `| **Media (ms)** | ${statsA.Media} | ${statsB.Media} |\n`;
        markdownOutput += `| **Mediana (ms)** | ${statsA.Mediana} | ${statsB.Mediana} |\n`;
        markdownOutput += `| **Desviación Estándar** | ${statsA.StdDev} | ${statsB.StdDev} |\n`;
        markdownOutput += `| **Mínimo (ms)** | ${statsA.Min} | ${statsB.Min} |\n`;
        markdownOutput += `| **Máximo (ms)** | ${statsA.Max} | ${statsB.Max} |\n`;
        markdownOutput += `| **Percentil 95 (ms)** | ${statsA.P95} | ${statsB.P95} |\n`;
        markdownOutput += `| **Coef. Variación (CV)** | ${statsA.CV} | ${statsB.CV} |\n\n`;
      }
    }
    markdownOutput += `---\n\n`;
  }

  // Guardar en archivo y notificar
  fs.writeFileSync(outputFile, markdownOutput);
  console.log(`\n✅ Procesamiento estadístico completado con éxito.`);
  console.log(`📄 Tablas listas para copiar y pegar generadas en: ./resultados/tablas_seccion9.md\n`);
};

generarTablasMarkdown();