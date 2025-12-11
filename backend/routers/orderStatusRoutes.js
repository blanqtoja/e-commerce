//Stan Zamówienia: pobranie kompletnej listy

import express from 'express'
import { getAllStatuses } from '../controllers/orderStatusController.js';

const orderStatusRouter = express.Router();

// GET app_url/status - zwraca wszystkie możliwe stany zamówienia
orderStatusRouter.get('/', getAllStatuses);

export default orderStatusRouter;