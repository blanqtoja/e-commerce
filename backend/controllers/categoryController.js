import {
    StatusCodes,
} from 'http-status-codes';
import { listCategories } from '../services/categoryService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getAllCategories = asyncHandler(async (req, res) => {
    const categories = await listCategories();
    res.status(StatusCodes.OK).json(categories);
})