import Product from "../models/product.js";
import { NoContentError, NotFoundError } from "../utils/errors.js";
import { createCategory, getCategoriesByNames } from "./categoryService.js";

export async function listProducts() {
    const products = await Product.find().populate('categories');
    console.log(JSON.stringify(products.categories))
    if (products.length == 0) {
        throw new NoContentError('No products');
    }
    return products;
}

export async function createProduct(payload) {
    // firstly search for existing cat, search by name
    const existingCategories = await getCategoriesByNames(payload.categories);
    const existingCategoryNames = existingCategories.map(cat => cat.name);

    const missingCategoryNames = payload.categories.filter(
        catName => !existingCategoryNames.includes(catName)
    );

    // create missing cats
    let newCategories = [];
    if (missingCategoryNames.length > 0) {
        newCategories = await Promise.all(
            missingCategoryNames.map(async (catName) => {
                return await createCategory({ name: catName });
            })
        );
    }
    const finalCategories = [...existingCategories, ...newCategories];

    const product = new Product({
        name: payload.name,
        price: payload.price,
        weight: payload.weight,
        description: payload.description,
        categories: finalCategories.map(cat => cat._id)
    });

    return product.save();
}

export async function getProductById(productId) {
    const product = await Product.findById(productId).populate('categories');
    console.log('product: ', product.categories)
    if(!product){
        throw new NotFoundError(`Product ${productId} not found`);
    }
    return product;
}

export async function updateProductById(productId, payload) {
    const updatedProduct = await Product.findByIdAndUpdate(
        productId,
        payload,
        {
            new: true,
            runValidators: true
        }
    );
    
    if (!updatedProduct) {
        throw new NotFoundError(`Product ${productId} not found`);

    }

    return updatedProduct;
}