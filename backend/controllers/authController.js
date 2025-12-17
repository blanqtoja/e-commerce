//todo: handler dla logowania i rejestracji

import bcrypt from "bcryptjs";
import { StatusCodes } from "http-status-codes";
import { asyncHandler } from "../utils/asyncHandler.js";
import { generateToken, generateRefreshToken } from "../utils/jwt.js";
import { NotFoundError, UnauthorizedError } from "../utils/errors.js";
import User from "../models/user.js";
import { listAdmins, listClients, listUsers, saveRefreshToken, refreshAccessToken, logoutUser } from "../services/authService.js";

export const register = asyncHandler(async(req, res) => {

    // user send email, password, username in body request
    const {email, password, username} = req.body;

    //hashing password 
    const salt = 10;
    const hashedPassword = await bcrypt.hash(password, salt);

    //create new user in DB
    const user = await User.create(
        { 
            email, 
            password: hashedPassword,
            username, 
            role: 'CLIENT'
        });

    // in token avoid using personal data, token is not encrypted
    const accessToken = generateToken({id: user._id, email: user.email, role: user.role});
    const refreshToken = generateRefreshToken({id: user._id, email: user.email});
    
    await saveRefreshToken(user._id, refreshToken);

    res.status(StatusCodes.CREATED).json({
        accessToken,
        refreshToken,
        user: {
            id: user._id,
            email: user.email,
            role: user.role
        }
    });
});


export const login = asyncHandler(async(req, res)=>{
    // user pass email and password 
    const {email, password} = req.body;
    const user = await User.findOne({email});
    if(!user){
        throw new NotFoundError(`User with email: ${email} does not exist`);
    }

    if (!(await bcrypt.compare(password, user.password))) {
        throw new UnauthorizedError('Invalid credentials');
    }

    const accessToken = generateToken({id: user._id, email: user.email, role: user.role});
    const refreshToken = generateRefreshToken({id: user._id, email: user.email});
    
    await saveRefreshToken(user._id, refreshToken);

    res.status(StatusCodes.OK).json({
        accessToken,
        refreshToken,
        user: {
            id: user._id,
            email: user.email,
            role: user.role,
        }
    });

});


export const registerAdminUser = asyncHandler(async(req, res) => {
    // user send email, password, username in body request
    const {email, password, username} = req.body;

    //hashing password 
    const salt = 10;
    const hashedPassword = await bcrypt.hash(password, salt);

    //create new user in DB
    const user = await User.create(
        { 
            email, 
            password: hashedPassword,
            username, 
            role: 'ADMIN'
        });

    // in token avoid using personal data, token is not encrypted
    const accessToken = generateToken({id: user._id, email: user.email, role: user.role});
    const refreshToken = generateRefreshToken({id: user._id, email: user.email});
    
    // Save refresh token to database
    await saveRefreshToken(user._id, refreshToken);

    res.status(StatusCodes.CREATED).json({
        accessToken,
        refreshToken,
        user: {
            id: user._id,
            email: user.email,
            role: user.role
        }
    });
});


export const getAdmins = asyncHandler( async(req, res)=>{
    const admins = await listAdmins();
    res.status(StatusCodes.OK).json(admins);
})

export const getUsers = asyncHandler( async(req, res)=>{
    const users = await listUsers();
    res.status(StatusCodes.OK).json(users);
})

export const getClients = asyncHandler( async(req, res)=>{
    const clients = await listClients();
    res.status(StatusCodes.OK).json(clients);
})

export const refresh = asyncHandler(async(req, res) => {
    const { refreshToken } = req.body;
    
    const tokens = await refreshAccessToken(refreshToken);
    
    res.status(StatusCodes.OK).json(tokens);
});

export const logout = asyncHandler(async(req, res) => {
    const { refreshToken } = req.body;
    const userId = req.user.id;
    
    await logoutUser(userId, refreshToken);
    
    res.status(StatusCodes.OK).json({ 
        message: 'Logged out successfully' 
    });
});
