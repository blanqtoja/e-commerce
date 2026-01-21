// Zamówienia:
// GET app_url/orders - zwraca wszystkie zamówienia
// POST app_url/orders - dodaje zamówienie (parametry w ciele żądania)
// PATCH app_url/orders/id - zmiana stanu zamówienia o podanym identyfikatorze, dane w formacie JSON PATCH. Dopuszczalne są inne warianty, np. PUT app_url/orders/id z nowym stanem i pozostałymi parametrami zamówienia w ciele żądania.
// GET app_url/orders/status/id - pobranie zamówień z określonym stanem

import express from 'express'
import { getAllOrders, getOrdersByStatus, insertOrder, updateOrder, addOpinionToOrder, getCartUser, getProductsFromOrder} from '../controllers/orderController.js';
import { authenticate } from '../middleware/auth.js';

const orderRouter = express.Router();

// GET - returns list of all orders
orderRouter.get('/', authenticate, getAllOrders);

// POST - insert order
orderRouter.post('/', authenticate, insertOrder);

// PATCH app_url/orders/id - zmiana stanu zamówienia o podanym identyfikatorze, dane w formacie JSON PATCH. Dopuszczalne są inne warianty, np. PUT app_url/orders/id z nowym stanem i pozostałymi parametrami zamówienia w ciele żądania.
orderRouter.patch('/id/:id', updateOrder);

// GET /status/id - collects orders with a specific status
orderRouter.get('/status/:name', getOrdersByStatus);

// GET /cart/userid - collects cart with a cart for speciffic user
orderRouter.get('/cart/:userid', getCartUser);

// get all prods from order
orderRouter.get('/products/:orderId', getProductsFromOrder);

//todo:  Metoda POST app_url/orders/{id}/opinions powinna umożliwiać dodanie opinii do zamówienia o podanym identyfikatorze.
//todo: zabezpiecz metodę przed nieautoryzowanym dostępem
// POST app_url/orders/{id}/opinions 
orderRouter.post('/:id/opinions', authenticate, addOpinionToOrder);

export default orderRouter;