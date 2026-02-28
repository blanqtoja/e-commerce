import Product from "../models/product.js";
import { NoContentError, NotFoundError } from "../utils/errors.js";

export async function listProducts() {
    const products = await Product.find();
    if (products.length == 0) {
        throw new NoContentError('No products');
    }
    return products;
}

export async function createProduct(payload) {
    const product = new Product(payload);
    return product.save();
}

export async function getProductById(productId) {
    const product = await Product.findById(productId).populate('categories.category');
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