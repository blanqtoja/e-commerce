import jwt from 'jsonwebtoken';

const SECRET = process.env.JWT_SECRET || 'cBXfnB2Pu9UuKsDynR37GQTedzbuodgpJbMa/pr8jLnfC5N65CLBI8mwZv1vI5ctkuOKV+F2PGXFw49pc7mfSg==';
const EXPIRES_IN = process.env.JWT_EXPIRES_IN || '15m';

export function generateToken(payload) {
    return jwt.sign(payload, SECRET, { expiresIn: EXPIRES_IN});
}

export function verifyToken(token) {
    return jwt.verify(token, SECRET);
}