import User from "../models/user.js";
import { NoContentError, NotFoundError, UnauthorizedError } from "../utils/errors.js";
import { verifyRefreshToken, generateToken, generateRefreshToken } from "../utils/jwt.js";

export async function saveRefreshToken(userId, refreshToken) {
    const user = await User.findById(userId);
    if (!user) {
        throw new NotFoundError('User not found');
    }

    user.refreshTokens.push({ token: refreshToken });
    
    //multiple divices
    if (user.refreshTokens.length > 5) {
        user.refreshTokens = user.refreshTokens.slice(-5);
    }
    
    await user.save();
}

export async function removeRefreshToken(userId, refreshToken) {
    const user = await User.findById(userId);
    if (!user) {
        throw new NotFoundError('User not found');
    }

    user.refreshTokens = user.refreshTokens.filter(rt => rt.token !== refreshToken);
    await user.save();
}

export async function refreshAccessToken(refreshToken) {
    if (!refreshToken) {
        throw new UnauthorizedError('Refresh token is required');
    }

    let decoded;
    try {
        decoded = verifyRefreshToken(refreshToken);
    } catch (error) {
        throw new UnauthorizedError('Invalid or expired refresh token');
    }

    const user = await User.findById(decoded.id);
    if (!user) {
        throw new NotFoundError('User not found');
    }

    const tokenExists = user.refreshTokens.some(rt => rt.token === refreshToken);
    if (!tokenExists) {
        throw new UnauthorizedError('Refresh token not found or has been revoked');
    }

    //generate new tokens
    const newAccessToken = generateToken({
        id: user._id,
        email: user.email,
        role: user.role
    });

    const newRefreshToken = generateRefreshToken({
        id: user._id,
        email: user.email
    });

    // remove old refresh token and save new one
    await removeRefreshToken(user._id, refreshToken);
    await saveRefreshToken(user._id, newRefreshToken);

    return {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
        user: {
            id: user._id,
            email: user.email,
            role: user.role
        }
    };
}

export async function logoutUser(userId, refreshToken) {
    if (refreshToken) {
        await removeRefreshToken(userId, refreshToken);
    }
}

export async function listAdmins() {
    const admins = await User.find({ role: 'ADMIN' });

    if (admins.length === 0) {
        throw new NoContentError('No administrators');
    }

    return admins; 
}

export async function listUsers() {
    const users = await User.find();

    if (users.length === 0) {
        throw new NoContentError('No users');
    }

    return users; 
}

export async function listClients() {
    const clients = await User.find({ role: 'CLIENT' });

    if (clients.length === 0) {
        throw new NoContentError('No clients');
    }

    return clients; 
}