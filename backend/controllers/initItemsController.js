import { StatusCodes } from "http-status-codes";
import { asyncHandler } from "../utils/asyncHandler.js";

export const initItems = asyncHandler( async(req, res)=>{
    // user send json file
    // user: [
    //     {
    //         username.
    //         email,
    //         password,
    //         role
    //     },
    // ]

    data = req.body

    if (req.doby.clear === 'true'){
        await clearDataBase();
    }

    const result = await initItems(data);

    res.status(StatusCodes.CREATED).json({result});
}); 

export const clearAllData = asyncHandler( async(req, res)=>{
    await clearDataBase();
    res.status(StatusCodes.OK).json({ message: 'DataBase cleared'});
})
