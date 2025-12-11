import { postGenerate } from '../controllers/geminiController.js';
import { Router } from 'express';

const geminiRouter = Router();

// post prompt
geminiRouter.post('/generate', postGenerate)

export default geminiRouter;
