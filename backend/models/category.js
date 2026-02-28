import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
    name:
    {
        type: String,
        required: true,
        minlength: 2,
        maxlength: 100
    }
})

export default mongoose.model("Category", categorySchema);
