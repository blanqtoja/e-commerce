// Produkt:
//       wyświetlenie kompletnej listy,
//       wyświetlenie jednego elementu (po identyfikatorze),
//       dodanie elementu, 
//       zmiana elementu (dowolna właściwość poza identyfikatorem)

import express from 'express'
import Product from '../models/product'

const productRouter = express.Router();

// GET complete list of products
productRouter.get('/all', async (req, res) => {
    try {
        const arr = await Product.find();
        return arr;

    }
    catch (e) {
        console.error(e.message);
    }

})

export default productRouter;