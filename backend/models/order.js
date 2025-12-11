// amówienie: 
// data zatwierdzenia (data, dopuszczalny null),
//  stan zamówienia (jedno obowiązkowe odniesienie do encji Stan Zamówienia) 
// nazwa użytkownika,
//  email (oba typu tekst), 
// numer telefonu (typu tekst), 
// lista zamówionych towarów wraz z liczbą sztuk każdego towaru (liczby całkowite dodatnie). 
// Należy dodać odpowiednie tabele w bazie danych.
import mongoose from "mongoose";
// import { isEmail, isMobilePhone, } from 'validator';
import pkg from 'validator';
import Product from './product.js'

const { isEmail, isMobilePhone, } = pkg;

const orderSchema = new mongoose.Schema({
    ack_date: Date,
    status: {
        type: mongoose.Schema.Types.ObjectId, ref: "OrderStatus",
        // required: true
    },
    username: {
        type: String,
        required: true,
        minlength: 1,

    },
    email: {
        type: String,
        required: true,
        minlength: 1,
        validate: {
            validator: isEmail,
            message: 'invalid email'
        }

    },
    phone: {
        type: String,
        required: true,
        minlength: 1,
        validate: {
            validator: isMobilePhone,
            message: 'invalid mobile phone number'
        }
    },
    products: {
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: true
        },
        amount: {
            type: Number,
            min: 1,
            validator: {
                validator: Number.isInteger,
                message: 'amount must be integer'
            }

        }
    }
})

// business logic prohibits status updates cases
orderSchema.methods.updateWithRules = function (updates) {
    if (this.status === 'CANCELED' && updates.status) {
        throw new Error('Cannot change status of canceled order');
    }

    // maybe the better option is to order orderStatuses in DB 
    // and then chceck if update is 'before' current status
    if (
        this.status === 'COMPLETED' &&
        (updates.status === 'APPROVED' ||
            updates.status === 'NOT_APPROVED')) {

        throw new Error('Cannot change status of completed order');
    }
    if (this.status === 'APPROVED' && updates.status === 'NOT_APPROVED') {
        throw new Error('Cannot change status from approved to not approved');
    }

    // is it necessary?
    const allowedUpdates = ['ackDate', 'status', 'username', 'email', 'phone', 'products'];
    for (let key of allowedUpdates) {
        if (updates[key] !== undefined) this[key] = updates[key];
    }
    return this.save();
};

// before save check if all products exist in DB
orderSchema.pre('save', async function (next) {
    for (let item of this.products) {
        const exists = await Product.exists({ _id: item.product })
        if (!exists) {
            const err = new Error(`Product with id ${item.product} does not exist`);
            err.name = 'ValidationError';
            return next(err);
        }
    }
    next();
});

export default mongoose.model('Order', orderSchema)