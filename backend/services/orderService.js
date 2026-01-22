import Order from '../models/order.js';
import { NotFoundError, NoContentError, BadRequestError } from '../utils/errors.js';

export async function listOrders() {
  const orders = await Order.find();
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

export async function listOrdersByStatus(name) {
  const orders = await Order.find({ status: name });
  if (orders.length === 0) {
      throw new NoContentError('No matching orders');
  }
  return orders;
}

export async function cartByUser(userid) {
  const orders = await Order.find({ status: 'NOT_APPROVED', username: userid }).populate('products.product');
  console.log('Cart data:', JSON.stringify(orders, null, 2));
  return orders;
}

export async function getAllOrdersForUser(userid) {
  console.log('getAllOrdersForUser called with userid:', userid);
  const orders = await Order.find({ username: userid }).populate('products.product').sort({ ack_date: -1 });
  console.log('User orders:', orders);
  return orders;
}

export async function listProductsFromOrder(orderId) {
  const order = await Order.findById(orderId).populate('products');

  if (!order) {
    throw new Error('Order not found');
  }

  if (order.products.length === 0) {
    return []; 
  }

  return order.products;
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
