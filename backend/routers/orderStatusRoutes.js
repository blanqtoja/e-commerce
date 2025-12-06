//Stan Zamówienia: pobranie kompletnej listy

import express from 'express'
import OrderStatus from '../models/orderStatus.js'
import {
    ReasonPhrases,
    StatusCodes,
    getReasonPhrase,
    getStatusCode,
} from 'http-status-codes';

const orderStatusRouter = express.Router();

// TODO: rozbić na ocntroller, service

// GET app_url/status - zwraca wszystkie możliwe stany zamówienia
orderStatusRouter.get('/', async (req, res) => {
    try {
        const states = await OrderStatus.find();
        if (states.length > 0) {
            return res.status(StatusCodes.OK).json(states);
        }
        else {
            return res.status(StatusCodes.NO_CONTENT).json([]);
        }

    }
    catch (e) {
        console.error(e.message);

        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            error: ReasonPhrases.INTERNAL_SERVER_ERROR,
            message: e.message
        })
    }
})

export default orderStatusRouter;