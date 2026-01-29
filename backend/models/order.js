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
import Product from './product.js';
import User from './user.js';

const { isEmail, isMobilePhone, } = pkg;
import {OpinionError} from '../utils/errors.js';

const orderSchema = new mongoose.Schema({
    ack_date: Date,
    status: {
        type: String,
        enum: ['NEW', 'APPROVED', 'NOT_APPROVED', 'COMPLETED', 'CANCELED'],
        required: true,
    },
    username: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        // type: String,
        required: true,
        // minlength: 1,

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
        required: false,
        minlength: 1,
        validate: {
            validator: isMobilePhone,
            message: 'invalid mobile phone number'
        }
    },
    products: [
        {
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
    ],

    opinions: [
        {
            text: {
                type: String,
                required: true,
                minlength: 1,
            },
            stars: {
                required: true,
                type: Number,
                enum: [1, 2, 3, 4, 5],
            },
            createdAt: {
                type: Date,
                default: Date.now,
            }
        }
    ]
})

// business logic prohibits status updates cases
orderSchema.methods.updateWithRules = async function (updates) {
    if (!updates || typeof updates !== 'object') {
        throw new Error('No updates provided');
    }

    console.log(`updateWithRules: ${JSON.stringify(updates)}`);

    const currentStatus = this.status;
    const newStatus = updates.status;

    if (currentStatus === 'CANCELED' && newStatus) {
        throw new Error('Cannot change status of canceled order');
    }

    if (
        currentStatus === 'COMPLETED' &&
        newStatus &&
        ['APPROVED', 'NOT_APPROVED'].includes(newStatus)
    ) {
        throw new Error('Cannot change status of completed order');
    }

    if (currentStatus === 'APPROVED' && newStatus === 'NOT_APPROVED') {
        throw new Error('Cannot change status from approved to not approved');
    }

    if (newStatus && newStatus === currentStatus) {
        delete updates.status;
    }

    const allowedUpdates = [
        'ack_date',
        'status',
        'username',
        'email',
        'phone',
        'products'
    ];

    for (const key of allowedUpdates) {
        if (updates[key] !== undefined) {
            this[key] = updates[key];
        }
    }

    return this.save();
};

orderSchema.methods.addOpinion = async function (text, stars) {

    if (!['COMPLETED', 'CANCELED'].includes(this.status)) {
        throw new OpinionError('Cannot add opinion unless order is completed or canceled');
    }

    if (!text || !text.trim()) {
        throw new OpinionError('Opinion text is required');
    }

    if (![1, 2, 3, 4, 5].includes(stars)) {
        throw new OpinionError('Stars must be an integer between 1 and 5');
    }

    this.opinions.push({
        text: text.trim(),
        stars
    });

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