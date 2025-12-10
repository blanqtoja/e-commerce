// Produkt:
//       wyświetlenie kompletnej listy,
//       wyświetlenie jednego elementu (po identyfikatorze),
//       dodanie elementu, 
//       zmiana elementu (dowolna właściwość poza identyfikatorem)

import express from 'express';
import { getAllProducts, getProductById, insertProduct, updateProduct } from '../controllers/productController.js';

const productRouter = express.Router();

// TODO: rozbić na ocntroller, service

// Insert product do db
productRouter.post('/', insertProduct);

// GET complete list of products
productRouter.get('/', getAllProducts);

// GET product by ID
productRouter.get('/id/:id', getProductById);

// PUT update product by id
productRouter.put('/id/:id', updateProduct);

export default productRouter;