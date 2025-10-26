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
        minlength: 2,
        maxlength: 100
    },
    description: String,
    price: Number,
    weight: Number,
    category: String
    // category: { type: Schema.Types.ObjectId, ref: 'Category', ref: "Category" } // uncomment later
})

export default mongoose.model("Product", productSchema);
