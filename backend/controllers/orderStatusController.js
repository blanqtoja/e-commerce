import { StatusCodes } from 'http-status-codes';
import { getAllOrderStatuses } from '../services/orderStatusService.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const getAllStatuses = asyncHandler(async (req, res) => {
    const statuses = await getAllOrderStatuses();
    res.status(StatusCodes.OK).json(statuses);
})