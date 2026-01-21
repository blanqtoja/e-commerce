//todo: handler dla logowania i rejestracji

import bcrypt from "bcryptjs";
import { StatusCodes } from "http-status-codes";
import { asyncHandler } from "../utils/asyncHandler.js";
import { generateToken } from "../utils/jwt.js";
import { NotFoundError } from "../utils/errors.js";
import User from "../models/user.js";
import { listAdmins, listClients, listUsers } from "../services/authService.js";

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
    const token = generateToken({id: user._id, email: user.email});

    res.status(StatusCodes.CREATED).json({
        token,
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

    const token = generateToken({id: user._id, email: user.email, type:user.type});
    res.status(StatusCodes.OK).json({
        token,
        user: {
            id: user._id,
            email: user.email,
            type: user.type,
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
    const token = generateToken({id: user._id, email: user.email});

    res.status(StatusCodes.CREATED).json({
        token,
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

export const getCurrentUser = asyncHandler( async(req, res)=>{
    // req.user is set by authenticate middleware
    const user = await User.findById(req.user.id);
    if(!user){
        throw new NotFoundError('User not found');
    }
    res.status(StatusCodes.OK).json({
        id: user._id,
        email: user.email,
        username: user.username,
        type: user.type,
        role: user.role
    });
})

