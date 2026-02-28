import generateContentGemini from "../services/geminiService.js";
import Product from "../models/product.js";
import {
  StatusCodes,
} from "http-status-codes";
import { asyncHandler } from "../utils/asyncHandler.js";
import { EmptyResponse, NotFoundError } from "../utils/errors.js";


// GET app_url/products/{id}/seo-description
// , który zwraca opis produktu w formie HTML zgodnej z wymaganiami SEO.
// a podstawie danych produktu dostępnych w bazie danych.
export const postGenerate = asyncHandler(async (req, res) =>{
  const { id: productId } = req.body
    console.log(productId)

    const product = await Product.findById(productId);

    if(!product){
        throw new NotFoundError(`Product ${productId} not found`);
    }

    const { name, description, price, weight, categories } = product;

    const prompt = `Generate only description about this product. Base on these informations:
                    name: ${name}; description: ${description}; price: ${price}; weight: ${weight}; categories: ${categories};
                    You have to use HTML tags with SEO requirements`;

    const pageContent = await generateContentGemini(prompt);

    if(pageContent == ''){
      throw new EmptyResponse('Model returned empty response');
    }
     
    console.log(pageContent);
    
    let text = pageContent.candidates[0].content.parts[0].text;

    console.log(text);
    res.status(StatusCodes.OK).json(text);
})


export const generateDescriptionFromData = asyncHandler(async (req, res) => {
    const { name, price, weight, categories } = req.body;

    if (!name) {
        throw new Error("Product name is required to generate description");
    }

    const prompt = `Generate a compelling product description based on these details:
    Product Name: ${name}
    Price: ${price}
    Weight: ${weight}
    Categories: ${categories}
    
    Requirements:
    1. Use HTML tags for formatting (e.g., <p>, <ul>, <strong>).
    2. Focus on SEO keywords related to the product name and categories.
    3. Make it persuasive and professional.
    4. Do not include the <html> or <body> tags, just the content.
    5. Limit description to 10 sentences.`;

    const pageContent = await generateContentGemini(prompt);
    
    if (pageContent === '') {
        throw new EmptyResponse('Model returned empty response');
    }
     
    let text = pageContent.candidates?.[0]?.content?.parts?.[0]?.text || "";

    text = text.replace(/```html/g, '').replace(/```/g, '');
    res.status(StatusCodes.OK).json({ description: text });
});