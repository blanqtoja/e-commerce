// Zamówienia:
// GET app_url/orders - zwraca wszystkie zamówienia
// POST app_url/orders - dodaje zamówienie (parametry w ciele żądania)
// PATCH app_url/orders/id - zmiana stanu zamówienia o podanym identyfikatorze, dane w formacie JSON PATCH. Dopuszczalne są inne warianty, np. PUT app_url/orders/id z nowym stanem i pozostałymi parametrami zamówienia w ciele żądania.
// GET app_url/orders/status/id - pobranie zamówień z określonym stanem

import express from 'express'
import Order from '../models/order.js'
import {
    ReasonPhrases,
    StatusCodes,
    getReasonPhrase,
    getStatusCode,
} from 'http-status-codes';

const orderRouter = express.Router();

// GET - returns list of all orders
orderRouter.get('/', async (req, res) => {
    try {
        const orders = await Order.find();

        if (orders.length > 0) {
            return res.status(StatusCodes.OK).json(orders);
        }
        return res.status(StatusCodes.NO_CONTENT).json([]);
    }
    catch (e) {
        console.error(e.message);
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            error: ReasonPhrases.INTERNAL_SERVER_ERROR,
            message: e.message
        })
    }
})

// POST - insert order
orderRouter.post('/', async (req, res) => {
    try {
        const newOrder = new Order(req.body);
        const savedOrder = await newOrder.save();
        return res.status(StatusCodes.CREATED).json(savedOrder);
    }
    catch (e) {
        console.error(e.message);

        if (e.name === 'ValidationError') {
            return res.status(StatusCodes.BAD_REQUEST).json({
                error: ReasonPhrases.BAD_REQUEST,
                message: e.message
            });
        }

        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            error: ReasonPhrases.INTERNAL_SERVER_ERROR,
            message: e.message
        })
    }
})


// PATCH app_url/orders/id - zmiana stanu zamówienia o podanym identyfikatorze, dane w formacie JSON PATCH. Dopuszczalne są inne warianty, np. PUT app_url/orders/id z nowym stanem i pozostałymi parametrami zamówienia w ciele żądania.
orderRouter.patch('/id/:id', async (req, res) => {
    try {

        const order = Order.findById(req.params.id);
        if (!order) {
            return res.status(StatusCodes.NOT_FOUND).json({ error: 'Order not found' });
        }

        const updates = req.body;
        for (let key in updates) {
            // case when such a key does not exist
            if (order[key] !== undefined) {
                order[key] = updates[key];
            }
        }
        const updatedOrder = await order.save();
        return res.status(StatusCodes.OK).json(updatedOrder);
    }
    catch (e) {
        console.error(e.message);

        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            error: ReasonPhrases.INTERNAL_SERVER_ERROR,
            message: e.message
        })
    }

})

// GET /status/id - collects orders with a specific status

orderRouter.get('/status/id/:id', async (req, res) => {
    try {
        const orders = await Order.find({ status: req.params.id });

        if (orders.length > 0) {
            return res.status(StatusCodes.OK).json(orders);
        }
        return res.status(StatusCodes.NO_CONTENT).json([]);
    }
    catch (e) {
        console.error(e.message);

        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            error: ReasonPhrases.INTERNAL_SERVER_ERROR,
            message: e.message
        })
    }
})

export default orderRouter;