import { postGenerate } from '../controllers/geminiController.js';
import { Router } from 'express';

const geminiRouter = Router();

// TODO: dodac index.js, poprawi strukture routow 

// post prompt
geminiRouter.post('/generate', postGenerate)

export default geminiRouter;
