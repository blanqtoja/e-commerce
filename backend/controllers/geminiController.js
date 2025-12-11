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

    const { name, description, price, weight, category } = product;

    // todo: zmienic prompt na bardizej precyzyjny, ma zwracac caly dokumnet html, a nie tylko opis
    const prompt = `Generate only description about this product. Base on these informations:
                    name: ${name}; description: ${description}; price: ${price}; weight: ${weight}; category: ${category};
                    You have to use HTML tags with SEO requirements`;

    const pageContent = await generateContentGemini(prompt);

    if(pageContent == ''){
      throw new EmptyResponse('Model returned empty response');
    }
     
    console.log(pageContent);
    
    // czy opis powinien byc w formie calej storny html?
    let text = pageContent.candidates[0].content.parts[0].text;
    text = text.replace(/^```html\n/, '').replace(/\n```$/, '');

    console.log(text);
    res.status(StatusCodes.OK).json(text);
})