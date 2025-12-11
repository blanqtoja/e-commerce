//Stan Zamówienia: pobranie kompletnej listy

import express from 'express'
import {
    ReasonPhrases,
    StatusCodes,
    getReasonPhrase,
    getStatusCode,
} from 'http-status-codes';
import { getAllStatuses } from '../controllers/orderStatusController.js';

const orderStatusRouter = express.Router();

// TODO: rozbić na ocntroller, service

// GET app_url/status - zwraca wszystkie możliwe stany zamówienia
orderStatusRouter.get('/', getAllStatuses);

export default orderStatusRouter;