import Order from '../models/order.js';
import { NotFoundError, NoContentError, BadRequestError } from '../utils/errors.js';

export async function listOrders() {
  const orders = await Order.find().populate('products.product');
  if (orders.length === 0) {
    throw new NoContentError('No orders');
  }
  return orders;
}

export async function createOrder(payload) {
  console.log(payload);
  const order = new Order(payload);
  return order.save();
}

export async function updateOrderById(orderId, updates) {
  if (!updates || typeof updates !== 'object') {
    throw new BadRequestError('Missing update payload');
  }
  const order = await Order.findById(orderId);
  if (!order) {
    throw new NotFoundError(`Order ${orderId} not found`);
  }
  return order.updateWithRules(updates);
}

export async function listOrdersByStatus(statusId) {
  const orders = await Order.find({ status: statusId });
  if (orders.length === 0) {
      throw new NoContentError('No matching orders');
  }
  return orders;
}

export async function addOpinion(orderId, text, stars) {
  if (!text || !stars) {
    throw new BadRequestError('Text and stars are required');
  }

  const order = await Order.findById(orderId);
  if (!order) {
    throw new NotFoundError(`Order ${orderId} not found`);
  }

  return await order.addOpinion(text, stars);
}

export async function getUserNotApprovedOrders(userId) {
  const orders = await Order.find({
    username: userId,
    status: 'NOT_APPROVED'
  })
  .populate('username')
  .populate('products.product');
  
  if (orders.length === 0) {
    throw new NoContentError('No NOT_APPROVED orders found');
  }
  
  return orders;
}

export async function listUserHistory(userId) {
  
  return await Order.find({
      username: userId, // username, to userId // todo: refactoring modelu user / order
      status: { $ne: 'NOT_APPROVED' } // $ne = Not Equal - eliminujemy koszyki
  })
  .populate('products.product')
  .sort({ ack_date: -1 });
};