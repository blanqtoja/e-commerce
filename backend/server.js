import express from "express";
import dotenv from 'dotenv';
import cors from 'cors';

import { connectDB, closeDB } from './db.js'
import geminiRouter from "./routers/geminiRoutes.js";
import { errorHandler } from "./utils/errorHandler.js";
import registerRoutes from "./routers/index.js";
import {ensureAdmin} from './config/initAdmin.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT
// connet to DB before start the server
await connectDB();

// CORS for dev
app.use(cors());

app.use(express.json());

registerRoutes(app);

app.use(errorHandler);

ensureAdmin();

// Server conneting
app.listen(PORT, "0.0.0.0", () => {
    console.log(`Serwer on port: ${PORT}`);
});


// Closing connection to DB
process.on('SIGINT', async () => {
    closeDB();
    process.exit(0);
})

export default app;
