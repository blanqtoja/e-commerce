import express from 'express';
import { searchProducts } from '../controllers/searchEngine.controller.js';

const router = express.Router();

router.get('/', searchProducts);

export default router;