import express from "express";
import dotenv from 'dotenv';
import cors from 'cors';

import categoryRoutes from "./routers/categoryRoutes.js";
import productRoutes from "./routers/productRoutes.js";

import { connectDB, client } from './db.js'

dotenv.config();

const app = express();
const PORT = 3000;

// connet to DB before start the server
await connectDB();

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