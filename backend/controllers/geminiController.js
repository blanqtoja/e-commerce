import generateContentGemini from "../services/geminiService.js";
import Product from "../models/product.js";
import {
  ReasonPhrases,
  StatusCodes,
  getReasonPhrase,
  getStatusCode,
} from "http-status-codes";

// handlers
export async function postGenerate(req, res) {
  // GET app_url/products/{id}/seo-description
  // , który zwraca opis produktu w formie HTML zgodnej z wymaganiami SEO.
  // a podstawie danych produktu dostępnych w bazie danych.
  console.log("postGenerate")

  try {
    
    const { id: productId } = req.body
    console.log(productId)

    const product = await Product.findById(productId);

    if(!product){
        return res.status(StatusCodes.NOT_FOUND).json({ error: `Product ${productId}`});
    }

        const { name, description, price, weight, category } = product;

    const prompt = `Generate only description about this product. Base on these informations:
                    name: ${name}; description: ${description}; price: ${price}; weight: ${weight}; category: ${category};
                    You have to use HTML tags with SEO requirements`;

    const pageContent = await generateContentGemini(prompt);

    if(pageContent != '') {
      console.log(pageContent);

      let text = pageContent.candidates[0].content.parts[0].text;
      text = text.replace(/^```html\n/, '').replace(/\n```$/, '');

      console.log(text);
      res.status(StatusCodes.OK).json(text);
    }

    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ error: 'request is empty' });
    
  } catch (error) {
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ error: error.message });
  }
}
