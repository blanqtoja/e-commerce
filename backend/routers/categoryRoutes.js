import express from 'express';

import { getAllCategories } from '../controllers/categoryController.js';

const categoryRouter = express.Router();


// get all categories
categoryRouter.get('/', getAllCategories)

export default categoryRouter;
