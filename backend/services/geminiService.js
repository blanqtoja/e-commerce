import { geminiConfig } from "../config/gemini.js";
import axios from 'axios';

export async function getBalance(){
    const response = await axios.get(`${geminiConfig.baseURL}/v1/balances`, {
        headers: {
            'X-GEMINI-APIKEY': geminiConfig.apiKey,
            'Content-Type': 'application/json'
        }

    });
    return response.data;
}
