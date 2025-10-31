// amówienie: 
// data zatwierdzenia (data, dopuszczalny null),
//  stan zamówienia (jedno obowiązkowe odniesienie do encji Stan Zamówienia) 
// nazwa użytkownika,
//  email (oba typu tekst), 
// numer telefonu (typu tekst), 
// lista zamówionych towarów wraz z liczbą sztuk każdego towaru (liczby całkowite dodatnie). 
// Należy dodać odpowiednie tabele w bazie danych.
import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
    ack_date: Date,
    status: {
        type: mongoose.Schema.Types.ObjectId, ref: "OrderStatus",
        // required: true
    },
    username: String,
    email: String,
    phone: String,
    products: {
        product: {
            type: mongoose.Schema.Types.ObjectId, ref: "Product",

            // required: true
        },
        amount: {
            type: mongoose.Schema.Types.Int32,
            min: 1
        }
    }
})

export default mongoose.model('Order', orderSchema)