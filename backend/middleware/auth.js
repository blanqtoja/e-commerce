import { StatusCodes } from "http-status-codes";
import { verifyToken } from "../utils/jwt.js";

export function authenticate(req, res, next) {
    try {
        const authHeader = req.headers.authorization;
        console.log('Auth header:', authHeader);

        if (!authHeader || !authHeader.startsWith('Bearer ')){
            console.log('Missing or invalid token format');
            return res.status(StatusCodes.UNAUTHORIZED).json({
                error: 'Missing or invalid token'
            });
        }

        // remove 'Bearer ' 
        const token = authHeader.substring(7);
        console.log('Extracted token:', token.substring(0, 20) + '...');
        const decoded = verifyToken(token);
        console.log('Decoded token:', decoded);

        // attach decoded data to request - authorized user
        req.user = decoded;
        next();
    }
    catch (e) {
        console.error('Auth error:', e.message);
        if (e.name === 'TokenExpiredError') {
            return res.status(StatusCodes.UNAUTHORIZED).json({ 
                error: 'Token expired' 
            });
        }
        return res.status(StatusCodes.UNAUTHORIZED).json({ 
            error: 'Invalid token' 
        });
    }
};

export function requireRole(...roles) {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(StatusCodes.UNAUTHORIZED).json({ error: 'Unauthorized' });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(StatusCodes.FORBIDDEN).json({ error: 'Insufficient permissions' });
        }

        next();
    };
};

export const requireAdmin = requireRole('ADMIN');
export const requireClient = requireRole('CLIENT');
