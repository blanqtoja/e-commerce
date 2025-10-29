import express from "express";
import dotenv from 'dotenv';
import cors from 'cors';

import categoryRoutes from "./routers/categoryRoutes.js";
import productRoutes from "./routers/productRoutes.js";
import orderRoutes from "./routers/orderRoutes.js";
import orderStatusRoutes from "./routers/orderStatusRoutes.js";

import { connectDB, closeDB } from './db.js'
import orderState from "./models/orderStatus.js";

dotenv.config();

const app = express();
const PORT = 3000;

// connet to DB before start the server
await connectDB();

// CORS for dev
app.use(cors());

app.use(express.json());

app.use('/categories', categoryRoutes);
app.use('/products', productRoutes);
app.use('/orders', orderRoutes);
app.use('/status', orderStatusRoutes);

// Server conneting
app.listen(PORT, () => {
    console.log(`Serwer on port: ${PORT}`);
});


// Closing connection to DB
process.on('SIGINT', async () => {
    closeDB();
    process.exit(0);
})