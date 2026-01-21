// Produkt:
// nazwa,
// opis (oba pola to tekst, opis może być w formie HTML),
// cena jednostkowa,
// waga jednostkowa (liczby z przecinkiem),
// kategoria towaru (jedno obowiązkowe odniesienie do encji Kategoria)

import mongoose from 'mongoose';
import { Schema } from 'mongoose';

const productSchema = new mongoose.Schema({
    name:
    {
        type: String,
        required: true,
        minlength: 1
    },
    description: {
        type: String,
        required: true,
        minlength: 1
    },
    price: {
        type: Number,
        required: true,
        validate: {
            validator: function (v) {
                return v > 0;
            },
            message: 'Price has to be positive number'
        }
    },
    weight: {
        type: Number,
        required: true,
        validate: {
            validator: function (v) {
                return v > 0;
            },
            message: 'Price has to be positive number'
        }
    },

    // TODO:
    // change Category field to smth like tags.
    // it will help us to implement more advanced search and filtering.
    category: {
        type: Schema.Types.ObjectId,
        ref: 'Category',
        ref: "Category"
    }
    // category: String
})

export default mongoose.model("Product", productSchema);
