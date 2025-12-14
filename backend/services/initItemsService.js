import OrderStatus from "../models/orderStatus.js";
import User from "../models/user.js";
import Category from "../models/category.js";
import Order from "../models/order.js";
import Product from "../models/product.js";
import {ItemAlreadyExist} from "../utils/errors.js";

export async function initProducts(data) {
    
    const result = []
    const existingProducts = await Product.find();
    if(!existingProducts) {
        if(data.products?.length) {
            for (const productData of data.products){
                if(productData.category){
                    // find category by name
                    const category = await Category.findOne({name: productData.category});
                    
                    // if category was found, assign it to productData
                    if(category) {
                        productData.category = category;
                    }
                }

                result.push(await Product.create(productData));
            }
        }
    }
    else {
        throw new ItemAlreadyExist('Products already exist in DB, to import products, DB should not contain products');
    }

    return result;

}

export async function initItems(data) {
    //POWINNO SIE INICJALIZOWAC TYLKO PRODUKTY, JESLI JEST PUSTA BAZA!!!
    //jak jest cos w bazie, to zwroc blad
    
    // counter 
    const results= {
        users: 0,
        categories: 0,
        products: 0,
        orderStatuses: 0,
        orders: 0
    };

    // initialization of all users in data
    // '?' - if users are undefined, next operations will not be executed
    if(data.users?.length) {
        for (const user of data.users){
            const hashedPassword = bcrypt(user.password, 10);
            // '...' unpacking iterable object to individual objects
            await User.create({...user, password: hashedPassword});
            results.users++;
        }
    }

    if(data.categories?.length) {
        const created = await Category.insertMany(data.categories);
        results.categories = created;
    }

    if(data.orderStatuses?.length) {
        const created = await OrderStatus.insertMany(data.categories);
        results.categories = created;
    }

    if(data.products?.length) {
        for (const productData of data.products){
            if(productData.category){
                // find category by name
                const category = await Category.findOne({name: productData.category});
                
                // if category was found, assign it to productData
                if(category) {
                    productData.category = category;
                }
            }

            await Product.create(productData);
            results.products++;
        }
    }

    if(data.orders?.length) {
        for(const orderData of data.orders){
            
            if (orderData.status) {
                const status = await OrderStatus.findOne({name: orderData.status});
                if (status) {
                    orderData.status = status;
                } 
            }

            
            // resolve products by name
            if(orderData.products.length){

                // temp list of found products
                let products = [] 
                
                for (const item of orderData.products){
                    const product = await Product.findOne({name: item.product});
                    if (product){
                        // asign to temp list
                        products = product._id;
                    }
                    
                    // to avoid endless loop
                    delete item.productName;
                }

                item.product = products;
            }

            await Order.create(orderData);
            results.orders++;
        }
    }

    return results;
}

export async function clearAllData(){
    await User.deleteMany({});
    await Category.deleteMany({});
    await Product.deleteMany({});
    await OrderStatus.deleteMany({});
    await Order.deleteMany({});
}

export async function clearProducts(){
    await Product.deleteMany({});
}
