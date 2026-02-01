import { postGenerate, generateDescriptionFromData } from '../controllers/geminiController.js';
import { Router } from 'express';

const geminiRouter = Router();

// post prompt
geminiRouter.post('/generate', postGenerate)
geminiRouter.post('/generate-description', generateDescriptionFromData);

export default geminiRouter;
