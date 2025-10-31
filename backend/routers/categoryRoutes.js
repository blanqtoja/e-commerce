import express from 'express';
import mongoose from 'mongoose';
import Category from '../models/category.js';
import {
    ReasonPhrases,
    StatusCodes,
    getReasonPhrase,
    getStatusCode,
} from 'http-status-codes';

const categoryRouter = express.Router();


// get all categories
categoryRouter.get('/', async (req, res) => {
    try {
        const categories = await Category.find();

        if (categories > 0) {
            return res.status(StatusCodes.OK).json(categories);
        }
        else {
            return res.status(StatusCodes.NO_CONTENT).json([]);
        }
    }
    catch (e) {
        console.error(e.message);
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            error: ReasonPhrases.INTERNAL_SERVER_ERROR,
            message: e.message
        })
    }
})

export default categoryRouter;
