import User from "../models/user.js";
import Category from "../models/category.js";
import Order from "../models/order.js";
import Product from "../models/product.js";
import { ItemAlreadyExist } from "../utils/errors.js";
import bcrypt from "bcryptjs";

export async function initProducts(data) {
    const existingProductsCount = await Product.countDocuments();
    
    if (existingProductsCount > 0) {
        throw new ItemAlreadyExist('Products already exist in DB.');
    }

    if (!data.products?.length) return [];

    const productPromises = data.products.map(async (productData) => {
        
        if (productData.categories?.length) {
            const categoryIds = await Promise.all(
                productData.categories.map(async (cat) => {
                    const catName = typeof cat === 'object' ? cat.name : cat;
                    const foundCategory = await Category.findOne({ name: catName });
                    return foundCategory ? foundCategory._id : null;
                })
            );

            productData.categories = categoryIds.filter(id => id !== null);
        }

        return Product.create(productData);
    });

    const result = await Promise.all(productPromises);
    return result;
}

// todo: replace loops by map
export async function initItems(data) {
    const adminEmail = process.env.DEFAULT_ADMIN_EMAIL;

    const otherUsersCount = await User.countDocuments({ email: { $ne: adminEmail } });
    const productsCount = await Product.countDocuments();
    const categoriesCount = await Category.countDocuments();
    const ordersCount = await Order.countDocuments();

    if (otherUsersCount > 0 || productsCount > 0 || categoriesCount > 0 || ordersCount > 0) {
        throw new ItemAlreadyExist('Database is not empty. Please clear the database before seeding.');
    }
    const results = {
        users: 0,
        categories: 0,
        products: 0,
        orders: 0
    };

    if(data.users?.length) {
        for (const user of data.users){
            const exists = await User.exists({ email: user.email });

            if (!exists) {
                const hashedPassword = await bcrypt.hash(user.password, 10); 
                await User.create({...user, password: hashedPassword});
                results.users++;
            } else {
                console.log(`Skipping existing user: ${user.email}`);
            }
        }
    }

    if(data.categories?.length) {
        const created = await Category.insertMany(data.categories);
        results.categories = created.length;
    }

    // remember categories have to exist in db to create products, so before calling initProducts(), resolse promises
    if(data.products?.length) {
        initProducts(data);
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
    console.log('Created: ', results);
    return results;
}

export async function clearDataBase() {
    const adminEmail = process.env.DEFAULT_ADMIN_EMAIL;

    if (adminEmail) {
        console.log(`Clearing DB but preserving admin: ${adminEmail}`);
        await User.deleteMany({ email: { $ne: adminEmail } });
    } else {
        console.warn("No DEFAULT_ADMIN_EMAIL in .env - deleting ALL users.");
        await User.deleteMany({});
    }

    await Category.deleteMany({});
    await Product.deleteMany({});
    await Order.deleteMany({});
}
export async function clearProducts(){
    await Product.deleteMany({});
}