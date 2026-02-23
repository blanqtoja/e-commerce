import express from 'express';
import { searchProducts } from '../controllers/searchEngine.controller.js';

const searchRouter = express.Router();

searchRouter.get('/', searchProducts);

export default searchRouter;