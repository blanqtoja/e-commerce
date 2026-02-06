// Zamówienia:
// GET app_url/orders - zwraca wszystkie zamówienia
// POST app_url/orders - dodaje zamówienie (parametry w ciele żądania)
// PATCH app_url/orders/id - zmiana stanu zamówienia o podanym identyfikatorze, dane w formacie JSON PATCH. Dopuszczalne są inne warianty, np. PUT app_url/orders/id z nowym stanem i pozostałymi parametrami zamówienia w ciele żądania.
// GET app_url/orders/status/id - pobranie zamówień z określonym stanem

import express from 'express'
import { getAllOrders, getOrdersByStatus, insertOrder, updateOrder, addOpinionToOrder, getUserNotApprovedOrdersHandler, getUserOrdersHistory } from '../controllers/orderController.js';
import { authenticate } from '../middleware/auth.js';

const orderRouter = express.Router();

// GET - returns list of all orders
orderRouter.get('/', authenticate, getAllOrders);

// POST - insert order
orderRouter.post('/', authenticate, insertOrder);

// zwraca historie zamowien dla usera
orderRouter.get('/user/history',authenticate, getUserOrdersHistory);

// PATCH app_url/orders/id - zmiana stanu zamówienia o podanym identyfikatorze, dane w formacie JSON PATCH. Dopuszczalne są inne warianty, np. PUT app_url/orders/id z nowym stanem i pozostałymi parametrami zamówienia w ciele żądania.
orderRouter.patch('/id/:id', updateOrder);

// GET /status/id - collects orders with a specific status
orderRouter.get('/status/id/:id', getOrdersByStatus);

//todo:  Metoda POST app_url/orders/{id}/opinions powinna umożliwiać dodanie opinii do zamówienia o podanym identyfikatorze.
//todo: zabezpiecz metodę przed nieautoryzowanym dostępem
// POST app_url/orders/{id}/opinions 
orderRouter.post('/:id/opinions', authenticate, addOpinionToOrder);

// GET /user/not-approved - get logged in user's NOT_APPROVED orders (fully populated)
orderRouter.get('/user/not-approved', authenticate, getUserNotApprovedOrdersHandler);

export default orderRouter;