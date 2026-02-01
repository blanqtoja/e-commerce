import User from "../models/user.js";
import Category from "../models/category.js";
import Order from "../models/order.js";
import Product from "../models/product.js";
import { ItemAlreadyExist } from "../utils/errors.js";
import bcrypt from "bcryptjs";

export async function initProducts(data) {
    const result = [];
    
    const existingProductsCount = await Product.countDocuments();
    
    if (existingProductsCount === 0) {
        if(data.products?.length) {
            for (const productData of data.products){
                if(productData.category){
                    // find category by name
                    const catName = typeof productData.category === 'object' ? productData.category.name : productData.category;
                    const category = await Category.findOne({name: catName});
                    
                    // if category was found, assign it to productData
                    if(category) {
                        productData.category = category._id; 
                    }
                }
                result.push(await Product.create(productData));
            }
        }
    }
    else {
        throw new ItemAlreadyExist('Products already exist in DB. To import products, DB should be empty or contain no products.');
    }

    return result;
}

export async function initItems(data) {
    const results = {
        users: 0,
        categories: 0,
        products: 0,
        orders: 0
    };

    if(data.users?.length) {
        for (const user of data.users){
            const hashedPassword = await bcrypt.hash(user.password, 10); 
            await User.create({...user, password: hashedPassword});
            results.users++;
        }
    }

    if(data.categories?.length) {
        const created = await Category.insertMany(data.categories);
        results.categories = created.length;
    }

    if(data.products?.length) {
        for (const productData of data.products){
            if(productData.category){
                 const catName = typeof productData.category === 'object' ? productData.category.name : productData.category;
                 const category = await Category.findOne({name: catName});
                
                if(category) {
                    productData.category = category._id;
                }
            }
            await Product.create(productData);
            results.products++;
        }
    }

    if(data.orders?.length) {
        for(const orderData of data.orders){
            
            if(orderData.products && orderData.products.length){
                
                for (const item of orderData.products){
                    const product = await Product.findOne({name: item.product});
                    
                    if (product){
                        item.product = product._id;
                    } else {
                        console.warn(`Product not found for order seed: ${item.product}`);
                    }
                    
                    delete item.productName; 
                }
            }

            await Order.create(orderData);
            results.orders++;
        }
    }

    return results;
}

export async function clearDataBase(){
    await User.deleteMany({});
    await Category.deleteMany({});
    await Product.deleteMany({});
    await Order.deleteMany({});
}

export async function clearProducts(){
    await Product.deleteMany({});
}