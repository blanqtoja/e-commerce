import { ReasonPhrases, StatusCodes } from "http-status-codes";

export function errorHandler(err, req, res, next) {
    const statusCode = err.statusCode || StatusCodes.INTERNAL_SERVER_ERROR;
    const message = err.message || ReasonPhrases.INTERNAL_SERVER_ERROR;

    console.error(err);

    res.status(statusCode).json({
        error: err.name || 'Error',
        message
    });
}