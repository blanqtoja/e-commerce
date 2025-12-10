// Zamówienia:
// GET app_url/orders - zwraca wszystkie zamówienia
// POST app_url/orders - dodaje zamówienie (parametry w ciele żądania)
// PATCH app_url/orders/id - zmiana stanu zamówienia o podanym identyfikatorze, dane w formacie JSON PATCH. Dopuszczalne są inne warianty, np. PUT app_url/orders/id z nowym stanem i pozostałymi parametrami zamówienia w ciele żądania.
// GET app_url/orders/status/id - pobranie zamówień z określonym stanem

import express from 'express'
import { getAllOrders, getOrdersByStatus, insertOrder, updateOrder } from '../controllers/orderController.js';

const orderRouter = express.Router();

// GET - returns list of all orders
orderRouter.get('/', getAllOrders);

// POST - insert order
orderRouter.post('/', insertOrder);

// PATCH app_url/orders/id - zmiana stanu zamówienia o podanym identyfikatorze, dane w formacie JSON PATCH. Dopuszczalne są inne warianty, np. PUT app_url/orders/id z nowym stanem i pozostałymi parametrami zamówienia w ciele żądania.
orderRouter.patch('/id/:id', updateOrder);

// GET /status/id - collects orders with a specific status
orderRouter.get('/status/id/:id', getOrdersByStatus);

export default orderRouter;