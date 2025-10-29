//Stan Zamówienia: pobranie kompletnej listy

import express from 'express'
import OrderState from '../models/orderState'

const orderStateRouter = express.Router();

// GET app_url/status - zwraca wszystkie możliwe stany zamówienia
orderStateRouter.get('/', async (req, res) => {
    try {
        const states = await OrderState.find();
        res.status(200).json(states);
    }
    catch (e) {
        console.error(e.message)
        res.status(500).json({ error: `Failed to fetch states ${e}` })
    }
})