import express from 'express';
import mongoose from 'mongoose';
import Category from '../models/category.js';

const categoryRouter = express.Router();


// get all categories
categoryRouter.get('/', async (req, res) => {
    try {
        const categories = await Category.find();
        res.json(categories)
    }
    catch (e) {
        console.error(e.message);
        res.status(500).json({ error: `Failed to fetch categories ${e}` });
    }
})

export default categoryRouter;
