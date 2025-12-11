import OrderStatus from '../models/orderStatus.js'

export async function getAllOrderStatuses() {
    return OrderStatus.find();
}