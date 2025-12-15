import {
    createOrder,
    listOrders,
    listOrdersByStatus,
    updateOrderById,
    addOpinion,
} from '../services/orderService.js';
import {
    StatusCodes,
} from 'http-status-codes';

import { asyncHandler } from '../utils/asyncHandler.js';

export const getAllOrders = asyncHandler(async (req, res) => {
    const orders = await listOrders();
    return res.status(StatusCodes.OK).json(orders);
});


export const insertOrder = asyncHandler(async (req, res) => {
    const savedOrder = await createOrder(req.body);
    return res.status(StatusCodes.CREATED).json(savedOrder);
});

export const updateOrder = asyncHandler(async (req, res) =>{
    const updatedOrder = await updateOrderById(req.params.id, req.body);
    return res.status(StatusCodes.OK).json(updatedOrder);
});

export const getOrdersByStatus = asyncHandler( async(req, res) =>{
    const orders = await listOrdersByStatus(req.params.id);
    return res.status(StatusCodes.OK).json(orders);
});

export const addOpinionToOrder = asyncHandler( async(req, res) =>{

    const result = await addOpinion(
        req.body.id, 
        req.body.text,
        req.body.stars
    );

    return res.status(StatusCodes.CREATED).json(result);
});
