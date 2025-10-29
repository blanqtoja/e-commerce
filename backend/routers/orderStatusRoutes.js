//Stan Zamówienia: pobranie kompletnej listy

import express from 'express'
import OrderStatus from '../models/orderStatus.js'

const orderStatusRouter = express.Router();

// GET app_url/status - zwraca wszystkie możliwe stany zamówienia
orderStatusRouter.get('/', async (req, res) => {
    try {
        const states = await OrderStatus.find();
        res.status(200).json(states);
    }
    catch (e) {
        console.error(e.message)
        res.status(500).json({ error: `Failed to fetch states ${e}` })
    }
})

export default orderStatusRouter;