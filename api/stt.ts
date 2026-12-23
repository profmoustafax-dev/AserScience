import type { Request, Response } from 'express';
import { handleSttRequest } from '../server/handlers/sttHandler.ts';

export default async function handler(req: Request, res: Response) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  await handleSttRequest(req, res);
}
