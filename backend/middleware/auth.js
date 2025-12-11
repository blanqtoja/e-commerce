import { StatusCodes } from "http-status-codes";
import { verifyToken } from "../utils/jwt";

export function authenticate(req, res, next) {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')){
            return res.status(StatusCodes.UNAUTHORIZED).json({
                error: 'Missing or invalid token'
            });
        }

        // remove 'Bearer ' 
        const token = authHeader.substring(7);
        const decoded = verifyToken(token);

        // attach decoded data to request - authorized user
        req.user = decoded;
        next();
    }
    catch (e) {
        if (e.name === 'TokenExpiredError') {
            return res.status(StatusCodes.UNAUTHORIZED).json({ 
                error: 'Token expired' 
            });
        }
        return res.status(StatusCodes.UNAUTHORIZED).json({ 
            error: 'Invalid token' 
        });
    }
}