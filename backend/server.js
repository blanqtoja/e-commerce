import express from "express";
import dotenv from 'dotenv';
import cors from 'cors';

import { connectDB, closeDB } from './db.js'
import geminiRouter from "./routers/geminiRoutes.js";
import { errorHandler } from "./utils/errorHandler.js";
import registerRoutes from "./routers/index.js";
import {ensureAdmin} from './config/initAdmin.js';
import cookieParser from "cookie-parser";

dotenv.config();

const app = express();
const PORT = process.env.PORT

// Initialize app
async function initializeApp() {
    // Connect to DB before start the server
    await connectDB();
    
    // CORS for dev
    app.use(cors({
        origin: 'http://localhost:3001',
        credentials: true
    }))
    
    app.use(express.json());
    app.use(cookieParser());
    
    registerRoutes(app);
    
    app.use(errorHandler);
    
    await ensureAdmin();
}

// Only start server if not in test mode
if (process.env.NODE_ENV !== 'test') {
    await initializeApp();
    
    // Server connecting
    app.listen(PORT, "0.0.0.0", () => {
        console.log(`Serwer on port: ${PORT}`);
    });
    
    // Closing connection to DB
    process.on('SIGINT', async () => {
        closeDB();
        process.exit(0);
    });
} else {
    // In test mode, just initialize without starting server
    await initializeApp();
}

export default app;
