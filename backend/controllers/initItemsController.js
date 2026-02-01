import { StatusCodes } from "http-status-codes";
import { asyncHandler } from "../utils/asyncHandler.js";
import { initItems, initProducts, clearDataBase } from "../services/initItemsService.js";
 
export const initProductsFromJSON = asyncHandler( async(req, res)=>{
    const data = req.body

    if (req.body.clear === 'true'){
        await clearDataBase();
    }

    const result = await initProducts(data);

    res.status(StatusCodes.CREATED).json({result});
}); 


export const initItemsFromJSON = asyncHandler( async(req, res)=>{
    const data = req.body

    if (req.body.clear === 'true'){
        await clearDataBase();
    }

    const result = await initItems(data);

    res.status(StatusCodes.CREATED).json({result});
}); 

export const clearAllData = asyncHandler( async(req, res)=>{
    await clearDataBase();
    res.status(StatusCodes.OK).json({ message: 'DataBase cleared'});
})
