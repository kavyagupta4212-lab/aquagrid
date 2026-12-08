import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '1mb' }));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

app.post('/api/conservation-ai', async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'Gemini API key is not configured in server Secrets.',
      });
      return;
    }

    const {
      householdSize = 4,
      dailyLiters = 580,
      areaName = 'Shakti Nagar',
      roofAreaSqm = 110,
      language = 'en',
      question = '',
    } = req.body ?? {};

    const safeLang = language === 'hi' ? 'Hindi (Devanagari)' : 'English';
    const prompt = `You are AquaGrid's Jabalpur municipal water conservation advisor.
Citizen profile:
- Locality: ${String(areaName).slice(0, 80)}, Jabalpur (Madhya Pradesh)
- Household size: ${Number(householdSize) || 4} persons
- Current estimated consumption: ${Number(dailyLiters) || 580} Liters/day (Benchmark: 135 LPCD = ${(Number(householdSize) || 4) * 135} L/day)
- Roof area for rainwater harvesting: ${Number(roofAreaSqm) || 110} sq.m
- Citizen question: ${String(question).slice(0, 300) || 'Give tailored water conservation and Ramnagara disruption resilience tips.'}

Respond strictly in ${safeLang}. Keep advice practical for Jabalpur households (overhead tanks, RO reject water reuse, Ramnagara WTP pressure schedules, monsoon roof harvesting).`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'Provide concise, actionable, realistic household water conservation recommendations tailored to Jabalpur.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.STRING,
              description: '2-sentence personalized assessment of the household water profile.',
            },
            potentialDailySavingsLiters: {
              type: Type.INTEGER,
              description: 'Estimated liters per day the household can realistically save.',
            },
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  action: { type: Type.STRING },
                  estimatedSavingsLitersPerDay: { type: Type.INTEGER },
                  difficulty: { type: Type.STRING },
                },
                required: ['title', 'action', 'estimatedSavingsLitersPerDay', 'difficulty'],
              },
            },
          },
          required: ['summary', 'potentialDailySavingsLiters', 'recommendations'],
        },
      },
    });

    const rawText = (response.text ?? '').trim();
    if (!rawText) {
      res.status(502).json({ error: 'Empty response returned by Gemini API.' });
      return;
    }

    const parsed = JSON.parse(rawText);
    res.json(parsed);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to generate AI conservation advice.';
    console.error('Gemini conservation-ai error:', message);
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AquaGrid server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
