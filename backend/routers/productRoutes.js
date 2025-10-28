// Produkt:
//       wyświetlenie kompletnej listy,
//       wyświetlenie jednego elementu (po identyfikatorze),
//       dodanie elementu, 
//       zmiana elementu (dowolna właściwość poza identyfikatorem)

import express from 'express';
import Product from '../models/product.js';

const productRouter = express.Router();

// Insert product do db
productRouter.post('/', async (req, res) => {
    try {
        const newProduct = new Product(req.body);
        const savedProduct = newProduct.save();
        res.status(201).json(savedProduct);
    }
    catch (e) {
        console.error('Products is not added', e)
        res.status(400).json({ error: e.message });
    }
})

// GET complete list of products
productRouter.get('/', async (req, res) => {
    try {
        const products = await Product.find();
        res.json(products)
    }
    catch (e) {
        console.error(e.message);
        res.status(500).json({ error: `Failed to fetch products ${e}` });
    }

})

productRouter.get('/id/:id', async (req, res) => {
    try {

        const product = await Product.findById(req.params.id);
        if (!product) {
            console.error('Product not found');
            return res.status(404).json({ error: 'Product not found' });
        }
        res.status(200).json(product);
    }
    catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Server error' });
    }
})

productRouter.put('/id/:id', async (req, res) => {
    try {

        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        if (!updatedProduct) {
            return res.status(404);
        }

        res.status(200).json(updatedProduct);
    }
    catch (e) {
        console.error('Products is not updated', e)
        res.status(400).json({ error: e.message });
    }
})

export default productRouter;