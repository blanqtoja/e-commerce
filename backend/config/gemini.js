import dotenv from 'dotenv'

export const geminiConfig = {
    apiKey: process.env.GEMINI_API,
    // apiSecret: process.env.GEMINI_SECRET,
    baseURL: 'https://api.gemini.com'
};