import Order from '../models/order.js';

export class NotFoundError extends Error {
  constructor(message) {
    super(message);
    this.name = 'NotFoundError';
  }
}

export async function listOrders() {
  return Order.find();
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
  return Order.find({ status: statusId });
}
