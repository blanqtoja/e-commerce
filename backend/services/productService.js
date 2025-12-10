import Product from "../models/product.js";

export async function listProducts() {
    return Product.find();
}

export async function createProduct(payload) {
    const product = new Product(payload);
    return product.save();
}

export async function getProductById(productId) {
    return Product.findById(productId);
}

export async function updateProduct(productId, payload) {
    const updatedProduct = await Product.findByIdAndUpdate(
        productId,
        payload,
        {
            new: true,
            runValidators: true
        }
    );
    return updatedProduct;
}