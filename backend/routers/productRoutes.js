// Produkt:
//       wyświetlenie kompletnej listy,
//       wyświetlenie jednego elementu (po identyfikatorze),
//       dodanie elementu, 
//       zmiana elementu (dowolna właściwość poza identyfikatorem)

import express from 'express';
import Product from '../models/product.js';
import {
    ReasonPhrases,
    StatusCodes,
    getReasonPhrase,
    getStatusCode,
} from 'http-status-codes';

const productRouter = express.Router();

// TODO: rozbić na ocntroller, service

// Insert product do db
productRouter.post('/', async (req, res) => {
    try {
        const newProduct = new Product(req.body);
        const savedProduct = await newProduct.save();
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
})

// GET complete list of products
productRouter.get('/', async (req, res) => {
    try {
        const products = await Product.find();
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

})

productRouter.get('/id/:id', async (req, res) => {
    try {

        const product = await Product.findById(req.params.id);
        if (!product) {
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
})

productRouter.put('/id/:id', async (req, res) => {
    try {

        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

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
})

export default productRouter;