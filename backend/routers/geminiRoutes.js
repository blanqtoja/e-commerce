import { getBalanceController } from '../controllers/geminiControllers.js';
import { Router } from 'express';

const geminiRouter = Router();

// get balance
geminiRouter.get('/balance', getBalanceController)

export default geminiRouter;
