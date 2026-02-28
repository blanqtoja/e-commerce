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

    categories: [{
        type: Schema.Types.ObjectId,
        ref: 'Category'
    }]
})

export default mongoose.model("Product", productSchema);
