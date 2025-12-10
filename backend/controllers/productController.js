import Product from '../models/product.js';
import {
    ReasonPhrases,
    StatusCodes,
    getReasonPhrase,
    getStatusCode,
} from 'http-status-codes';
import { createProduct, listProducts } from '../services/productService.js';

export async function insertProduct(req, res) {
    try {
        const savedProduct = await createProduct(req.body);
        return res.status(StatusCodes.CREATED).json(savedProduct);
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

export async function getAllProducts(req, res) {
    try {
        const products = await listProducts();
        if (products.length > 0) {
            return res.status(StatusCodes.OK).json(products);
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

export async function getProductById(req, res) {
    try {
    
            const product = await getProductById(req.params.id);
            if (!product) {
                // todo: delegate to NotFoundError
                return res.status(StatusCodes.NOT_FOUND).json({ error: 'Product not found' });
            }
            return res.status(StatusCodes.OK).json(product);
        }
        catch (e) {
            console.error(e.message);
    
            return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
                error: ReasonPhrases.INTERNAL_SERVER_ERROR,
                message: e.message
            })
        }
}

export async function updateProduct(params) {
    try {


        const updatedProduct = await updateProduct(req.params.id, req.body);

        if (!updatedProduct) {
            return res.status(StatusCodes.NOT_FOUND).json({ error: 'Product not found' });
        }

        return res.status(StatusCodes.OK).json(updatedProduct);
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