// Produkt:
// nazwa,
// opis (oba pola to tekst, opis może być w formie HTML),
// cena jednostkowa,
// waga jednostkowa (liczby z przecinkiem),
// kategoria towaru (jedno obowiązkowe odniesienie do encji Kategoria)

import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
    name:
    {
        type: Text,
        required: true,
        minlength: 2,
        maxlength: 100
    },
    description: Text,
    price: Number,
    weight: Number,
    category: mongoose.Schema.Types.ObjectId, ref: "Category"
})

export default mongoose.model("Product", productSchema);
