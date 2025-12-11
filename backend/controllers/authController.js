//todo: handler dla logowania i rejestracji

import { StatusCodes } from "http-status-codes";
import { asyncHandler } from "../utils/asyncHandler";
import { generateToken } from "../utils/jwt";
import { NotFoundError } from "../utils/errors";

export const register = asyncHandler(async(req, res) => {
    // user send email, password, username in body request
    const {email, password, username} = req.body;

    //hashing password 
    const salt = 10;
    const hashedPassword = await bcrypt.hash(password, salt);

    //create new user in DB
    const user = UserActivation.create({ email, password: hashedPassword, username});

    // in token avoid using personal data, token is not encrypted
    const token = generateToken({id: user._id, email: user.email});

    res.status(StatusCodes.CREATED).json({
        token,
        user: {
            id: user._id,
            email: user.email,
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

    const token = generateToken({id: user._id, email: user.email});
    res.status(StatusCodes.OK).json({
        token,
        user: {
            id: user._id,
            email: user.email,
        }
    });

});