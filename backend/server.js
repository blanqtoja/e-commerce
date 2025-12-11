import express from "express";
import dotenv from 'dotenv';
import cors from 'cors';

import categoryRoutes from "./routers/categoryRoutes.js";
import productRoutes from "./routers/productRoutes.js";
import orderRoutes from "./routers/orderRoutes.js";
import orderStatusRoutes from "./routers/orderStatusRoutes.js";

import { connectDB, closeDB } from './db.js'
import geminiRouter from "./routers/geminiRoutes.js";
import { errorHandler } from "./utils/errorHandler.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT
// connet to DB before start the server
await connectDB();

// CORS for dev
app.use(cors());

app.use(express.json());

app.use('/categories', categoryRoutes);
app.use('/products', productRoutes);
app.use('/orders', orderRoutes);
app.use('/status', orderStatusRoutes);
app.use('/gemini', geminiRouter)

app.use(errorHandler);

// Server conneting
app.listen(PORT, "0.0.0.0", () => {
    console.log(`Serwer on port: ${PORT}`);
});


// Closing connection to DB
process.on('SIGINT', async () => {
    closeDB();
    process.exit(0);
})