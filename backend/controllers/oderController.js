import OrderStatus from '../models/orderStatus.js'

export async function getAllStatuses() {
    return OrderStatus.find();
}