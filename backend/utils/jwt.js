import jwt from 'jsonwebtoken';

const SECRET = process.env.JWT_SECRET || 'cBXfnB2Pu9UuKsDynR37GQTedzbuodgpJbMa/pr8jLnfC5N65CLBI8mwZv1vI5ctkuOKV+F2PGXFw49pc7mfSg==';
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'xR8kP2mN9vL4qW7tY5uA3sD6fG1hJ8zX0bC2nM5vB9qW4eR7tY1uI3oP6aS8dF0gH2jK5lZ9xC7vB4nM2qW5eR8t';
const EXPIRES_IN = process.env.JWT_EXPIRES_IN || '15m';
const REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

export function generateToken(payload) {
    return jwt.sign(payload, SECRET, { expiresIn: EXPIRES_IN});
}

export function generateRefreshToken(payload) {
    return jwt.sign(payload, REFRESH_SECRET, { expiresIn: REFRESH_EXPIRES_IN});
}

export function verifyToken(token) {
    return jwt.verify(token, SECRET);
}

export function verifyRefreshToken(token) {
    return jwt.verify(token, REFRESH_SECRET);
}