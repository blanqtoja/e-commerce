import order from '../models/order.js';
import Order from '../models/order.js';
import { NotFoundError } from '../utils/errors.js';

export async function listOrders() {
    const orders = Order.find();
    if (orders.length == 0) {
        throw NoContentError('No orders');
    }
    return orders;
  return 
}

export async function createOrder(payload) {
  const order = new Order(payload);
  return order.save();
}

export async function updateOrderById(orderId, updates) {
  const order = await Order.findById(orderId);
  if (!order) {
    throw new NotFoundError(`Order ${orderId} not found`);
  }
  return order.updateWithRules(updates);
}

export async function listOrdersByStatus(statusId) {
    const orders =  Order.find({ status: statusId })
    if (orders.length == 0) {
        throw NoContentError('No matching orders');
    }
    return orders;
}
