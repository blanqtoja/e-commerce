import { getBalance } from "../services/geminiService.js";
import {
    ReasonPhrases,
    StatusCodes,
    getReasonPhrase,
    getStatusCode,
} from 'http-status-codes';

// handlers
export async function getBalanceController(req, res) {
    try {
        const balance = await getBalance();
        res.json(balance).status(StatusCodes.OK);
    }   
    catch (error) {
        res.json({error : error.message}).status(StatusCodes.INTERNAL_SERVER_ERROR);
    }
    
}