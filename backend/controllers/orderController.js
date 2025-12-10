import {
    createOrder,
    listOrders,
    listOrdersByStatus,
    updateOrderById,
    NotFoundError
} from '../services/orderService.js';
import {
    ReasonPhrases,
    StatusCodes,
    getReasonPhrase,
    getStatusCode,
} from 'http-status-codes';

export async function getAllOrders(req, res) {
    try {
        const orders = await listOrders();

        if (orders.length > 0) {
            return res.status(StatusCodes.OK).json(orders);
        }
        return res.status(StatusCodes.NO_CONTENT).json([]);
    }
    catch (e) {
        console.error(e.message);
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            error: ReasonPhrases.INTERNAL_SERVER_ERROR,
            message: e.message
        })
    }
}

export async function insertOrder(req, res) {
    try {
        const savedOrder = await createOrder(req.body);
        return res.status(StatusCodes.CREATED).json(savedOrder);
    }
    catch (e) {
        console.error(e.message);

        if (e.name === 'ValidationError') {
            return res.status(StatusCodes.BAD_REQUEST).json({
                error: ReasonPhrases.BAD_REQUEST,
                message: e.message
            });
        }

        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            error: ReasonPhrases.INTERNAL_SERVER_ERROR,
            message: e.message
        })
    }
}

export async function updateOrder(req, res) {
    try {
        const updatedOrder = await updateOrderById(req.params.id, req.body);
        return res.status(StatusCodes.OK).json(updatedOrder);
    }
    catch (e) {
        console.error(e.message);

        if (e instanceof NotFoundError) {
            return res.status(StatusCodes.NOT_FOUND).json({ error: e.message });
        }

        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            error: ReasonPhrases.INTERNAL_SERVER_ERROR,
            message: e.message
        })
    }
}


export async function getOrdersByStatus(req, res) {
    try {
        const orders = await listOrdersByStatus(req.params.id);

        if (orders.length > 0) {
            return res.status(StatusCodes.OK).json(orders);
        }
        return res.status(StatusCodes.NO_CONTENT).json([]);
    }
    catch (e) {
        console.error(e.message);

        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            error: ReasonPhrases.INTERNAL_SERVER_ERROR,
            message: e.message
        })
    }
}