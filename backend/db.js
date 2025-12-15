import dotenv from 'dotenv'
import mongoose from "mongoose";

dotenv.config();

// MongoDB uri - use TEST_MONGODB_URI for tests, otherwise production
const uri = process.env.TEST_MONGODB_URI || 
  `mongodb+srv://${process.env.MONGODB_USER}:${encodeURIComponent(process.env.MONGODB_PSWD)}@${process.env.MONGODB_CLUSTER}/${process.env.MONGODB_DB}?retryWrites=true&w=majority&appName=AJI`;

export async function connectDB() {
    try {
        await mongoose.connect(uri);
        console.log('MongoDB connected')
    }
    catch (e) {
        console.error('Error while connecting MongoDB: ', e);
        process.exit(1);
    }
}

export async function closeDB() {
    await mongoose.connection.close();
}
