import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleCoachRequest } from './server/handlers/coachHandler.ts';
import { handleTtsRequest } from './server/handlers/ttsHandler.ts';
import { handleSttRequest } from './server/handlers/sttHandler.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();

  app.use(express.json({ limit: '10mb' }));

  // Health & API routes
  app.get('/api/health', (_req, res) => {
    res.status(200).json({ ok: true, subjectId: 'science-prep3' });
  });

  app.post('/api/coach', handleCoachRequest);
  app.post('/api/tts', handleTtsRequest);
  app.post('/api/stt', handleSttRequest);

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Project Aser: Prep 3 Science server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
