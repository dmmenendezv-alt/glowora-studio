import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Cargar variables de entorno
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Inicialización de Gemini en el lado del servidor con opciones de telemetría obligatorias
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Endpoint de la API del Asesor de Belleza IA
app.post("/api/beauty-advisor", async (req, res) => {
  try {
    const { skinType, skinTone, skinUndertone, makeupGoal, concerns } = req.body;

    if (!ai) {
      return res.status(503).json({
        error: "Servicio de Inteligencia Artificial temporalmente no disponible (Falta GEMINI_API_KEY en el servidor).",
      });
    }

    const prompt = `Actúa como un maquillador profesional y experto en dermatología estética. Genera una asesoría de belleza personalizada y detallada basada en el siguiente perfil del usuario:
- Tipo de piel: ${skinType}
- Tono de piel: ${skinTone}
- Subtono de piel: ${skinUndertone}
- Enfoque de maquillaje deseado: ${makeupGoal}
- Preocupaciones de la piel: ${concerns && concerns.length > 0 ? concerns.join(", ") : "Ninguna en particular"}

Asegúrate de que tus sugerencias sean sumamente profesionales, realistas y adaptadas al tipo de piel para evitar parches o brillos no deseados. Escribe la respuesta completamente en Español.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "Eres un maquillador y estilista profesional de élite. Hablas en español formal y amigable, ofreciendo consejos técnicos muy precisos basados en la ciencia del cuidado de la piel y la teoría del color de maquillaje.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            skinAnalysis: { 
              type: Type.STRING, 
              description: "Análisis experto y empático de la combinación de su tipo de piel y preocupaciones bajo el enfoque seleccionado." 
            },
            preSkincareRoutine: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Lista de 3 a 5 pasos precisos de preparación (skincare prep) para que el maquillaje dure todo el día y no se cuartee."
            },
            idealColors: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Paletas y gamas de colores específicas (para ojos, labios y mejillas) ideales para su subtono y tono."
            },
            applicationTips: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Consejos técnicos de aplicación (ej. uso de esponja húmeda, brocha densa, polvos translúcidos en zonas específicas) adecuados para su piel."
            },
            suggestedProductTypes: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Categorías o tipos de productos que debería buscar (ej: 'Primer matificante con base de silicona', 'Fijador de maquillaje hidratante')."
            }
          },
          required: ["skinAnalysis", "preSkincareRoutine", "idealColors", "applicationTips", "suggestedProductTypes"]
        }
      }
    });

    const adviceText = response.text;
    if (!adviceText) {
      throw new Error("No se obtuvo respuesta de Gemini.");
    }

    const adviceData = JSON.parse(adviceText.trim());
    res.json(adviceData);

  } catch (error: any) {
    console.error("Error en el asesor de belleza IA:", error);
    res.status(500).json({ 
      error: "Ocurrió un error al procesar tu asesoría de belleza.", 
      details: error.message 
    });
  }
});

// Inicializar Vite en desarrollo o servir archivos estáticos en producción
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Iniciando en modo desarrollo con middleware de Vite...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Iniciando en modo producción...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Servidor full-stack Glowora corriendo en http://0.0.0.0:${PORT}`);
  });
}

setupServer();
