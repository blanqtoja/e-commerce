import express from "express";
import dotenv from 'dotenv';
import cors from 'cors';

import categoryRoutes from "./routers/categoryRoutes.js";

dotenv.config();

const app = express();
const PORT = 3000;


// Enviroment variables


// CORS for dev
app.use(cors());

app.use(express.json());

app.use('/', categoryRoutes);

// Server conneting
app.listen(PORT, () => {
    console.log(`Serwer on port: ${PORT}`);
});