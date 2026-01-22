import {
    createOrder,
    listOrders,
    listOrdersByStatus,
    updateOrderById,
    addOpinion,
    cartByUser,
    getAllOrdersForUser,
    listProductsFromOrder,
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
    console.log(req.body);
    const savedOrder = await createOrder(req.body);
    return res.status(StatusCodes.CREATED).json(savedOrder);
});

export const updateOrder = asyncHandler(async (req, res) =>{
    console.log(`updateOrder id=${req.params.id} payload=${JSON.stringify(req.body)}`);

    const updatedOrder = await updateOrderById(req.params.id, req.body);
    return res.status(StatusCodes.OK).json(updatedOrder);
});

export const getOrdersByStatus = asyncHandler( async(req, res) =>{
    const orders = await listOrdersByStatus(req.params.name);
    return res.status(StatusCodes.OK).json(orders);
});

export const getCartUser = asyncHandler( async(req, res) =>{
    const orders = await cartByUser(req.params.userid);
    return res.status(StatusCodes.OK).json(orders);
});

export const getUserAllOrders = asyncHandler( async(req, res) =>{
    const orders = await getAllOrdersForUser(req.params.userid);
    return res.status(StatusCodes.OK).json(orders);
});

export const getProductsFromOrder = asyncHandler( async(req, res) =>{
    const orders = await listProductsFromOrder(req.params.orderId);
    return res.status(StatusCodes.OK).json(orders);
});

export const addOpinionToOrder = asyncHandler( async(req, res) =>{
    console.log(`params id= ${req.params.id}, text= ${req.body.text}, text= ${req.body.stars}`)
    const result = await addOpinion(
        req.params.id, 
        req.body.text,
        req.body.stars
    );

    return res.status(StatusCodes.CREATED).json(result);
});
