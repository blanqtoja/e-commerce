// Stan Zamówienia:
//  nazwa(typu tekst) - predefiniowane w bazie stany:
//          NIEZATWIERDZONE,
//          ZATWIERDZONE,
//          ANULOWANE,
//          ZREALIZOWANE(nazwy można przetłumaczyć na angielski)

import mongoose from "mongoose";

const orderStatusSchema = new mongoose.Schema({
    name: {
        type: String,
        enum: ['NOT_APPROVED', 'APPROVED', 'CANCELED', 'COMPLETED'],
        required: true
    }

})

// export model with string name
export default mongoose.model('OrderStatus', orderStatusSchema)