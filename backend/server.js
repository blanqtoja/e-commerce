import express from "express";
import dotenv from 'dotenv';
import cors from 'cors';
import { MongoClient, ServerApiVersion } from "mongodb";

import categoryRoutes from "./routers/categoryRoutes.js";
import productRoutes from "./routers/productRoutes.js";

dotenv.config();

const app = express();
const PORT = 3000;

// MongoDB connetion
const uri = `mongodb+srv://${process.env.MONGODB_USER}:${encodeURIComponent(process.env.MONGODB_PSWD)}@${process.env.MONGODB_CLUSTER}/?retryWrites=true&w=majority&appName=AJI`;
const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});


async function connectDB() {
    try {
        await client.connect();
        console.log('MongoDB connected');
        // Send a ping to confirm a successful connection
        await client.db("admin").command({ ping: 1 });
        return client.db(process.env.MONGODB_DB)
    }
    catch (e) {
        console.error('Error while connecting MongoDB: ', e);
        process.exit(1);
    }
}

const dbPromise = connectDB();

// CORS for dev
app.use(cors());

app.use(express.json());

app.use('/', categoryRoutes);

app.use('/products', productRoutes);


// Server conneting
app.listen(PORT, () => {
    console.log(`Serwer on port: ${PORT}`);
});


// Closing connection to DB
process.on('SIGINT', async () => {
    await client.close();
    console.log('Connection to DB closed');
    process.exit(0);
})