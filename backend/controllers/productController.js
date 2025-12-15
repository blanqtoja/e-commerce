import Product from '../models/product.js';
import {
    ReasonPhrases,
    StatusCodes,
    getReasonPhrase,
    getStatusCode,
} from 'http-status-codes';
import { createProduct, listProducts , getProductById, updateProductById} from '../services/productService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const insertProduct = asyncHandler(async(req,res) => {
    const savedProduct = await createProduct(req.body);
    return res.status(StatusCodes.CREATED).json(savedProduct);
});

export const getAllProducts = asyncHandler(async(req,res) => {
    const products = await listProducts();
    return res.status(StatusCodes.OK).json(products);
});

export const getProduct = asyncHandler(async(req, res) =>{
    const product = await getProductById(req.params.id);
    return res.status(StatusCodes.OK).json(product);
});

export const updateProduct = asyncHandler(async(req, res) =>{
    const updatedProduct = await updateProductById(req.params.id, req.body);
    return res.status(StatusCodes.OK).json(updatedProduct);
});