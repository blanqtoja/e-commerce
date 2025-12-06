import { geminiConfig } from "../config/gemini.js";
import axios from "axios";

// export async function getBalance() {
//   const response = await axios.get(`${geminiConfig.baseURL}/v1/balances`, {
//     headers: {
//       "X-GEMINI-APIKEY": geminiConfig.apiKey,
//       "Content-Type": "application/json",
//     },
//   });
//   return response.data;
// }

export default async function generateContentGemini(prompt) {
  const API_KEY = process.env.GEMINI_API_KEY;
  const model = "gemini-2.5-flash";

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${API_KEY}`;

  const body = {
    contents: [
      {
        parts: [{ text: prompt }],
      },
    ],
  };

  try {
    const response = await axios.post(url, body, {
      headers: {
        "Content-Type": "application/json",
      },
    });

    return response.data;
  } catch (error) {
    console.error("Error from Gemini API:", err.response?.data || err.message);
    throw error;
  }
}
