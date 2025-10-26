// Produkt:
//       wyświetlenie kompletnej listy,
//       wyświetlenie jednego elementu (po identyfikatorze),
//       dodanie elementu, 
//       zmiana elementu (dowolna właściwość poza identyfikatorem)

import express from 'express'
import { getDB } from '../db.js';

const productRouter = express.Router();

// Insert product do db
productRouter.post('/', async (req, res) => {
    // Check if req has properties
    if (req.body && Object.keys(req.body).length > 0) {
        try {
            console.log('post req');
            console.log(req.body);

            const db = getDB();
            const productsColl = db.collection("products");
            const result = await productsColl.insertOne(req.body);
            console.log(
                `A document was inserted with the _id: ${result.insertedId}`,
            );
            res.status(201, `Product was inserted with id: ${result.insertedId}`);
        }
        catch (e) {
            console.error('Products is not added', e)
            res.status(500, `Product was not inserted ${e}`);
        }
    }
})

// GET complete list of products
productRouter.get('/', async (req, res) => {
    try {
        const db = getDB();
        const products = await db.collection('products').find().toArray();
        // console.log(products);
        res.send(products)
    }
    catch (e) {
        console.error(e.message);
    }

})

export default productRouter;