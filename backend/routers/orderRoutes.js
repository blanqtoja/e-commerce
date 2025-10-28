// Zamówienia:
// GET app_url/orders - zwraca wszystkie zamówienia
// POST app_url/orders - dodaje zamówienie (parametry w ciele żądania)
// PATCH app_url/orders/id - zmiana stanu zamówienia o podanym identyfikatorze, dane w formacie JSON PATCH. Dopuszczalne są inne warianty, np. PUT app_url/orders/id z nowym stanem i pozostałymi parametrami zamówienia w ciele żądania.
// GET app_url/orders/status/id - pobranie zamówień z określonym stanem

import express from 'express'
import Order from '../models/order.js'

const orderRouter = express.Router();

// GET - returns list of all orders
orderRouter.get('/', async (req, res) => {
    try {
        const orders = await Order.find();
        res.status(200).json(orders);
    }
    catch (e) {
        console.error(e.message)
        res.status(500).json({ error: `Failed to fetch orders ${e}` })
    }
})

// POST - insert order
orderRouter.post('/', async (req, res) => {
    try {
        const newOrder = await Order.create(req.body);
        res.status(201).json(newOrder);

    }
    catch (e) {
        console.error('Order is not added', e)
        res.status(400).json({ error: e.message });
    }
})


// PATCH app_url/orders/id - zmiana stanu zamówienia o podanym identyfikatorze, dane w formacie JSON PATCH. Dopuszczalne są inne warianty, np. PUT app_url/orders/id z nowym stanem i pozostałymi parametrami zamówienia w ciele żądania.
orderRouter.patch('/id/:id', async (req, res) => {
    try {

        const order = Order.findById(req.params.id);
        if (!order) {
            return res.status(404).json({ error: 'Order not found' });
        }

        const updates = req.body;
        for (let key in updates) {
            // case when such a key does not exist
            if (order[key] !== undefined) {
                order[key] = updates[key];
            }
        }
        await order.save();
        res.json(user);
    }
    catch (e) {
        res.status(500).json({ error: e });
    }

})

// GET /state/id - collects orders with a specific status

orderRouter.get('/state/id/:id', async (req, res) => {
    try {
        const order = await Order.findById();
        res.status(200).json(order);
    }
    catch (e) {
        console.error(e.message)
        res.status(500).json({ error: `Failed to fetch orders ${e}` })
    }
})

export default orderRouter;