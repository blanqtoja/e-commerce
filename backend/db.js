import { MongoClient, ServerApiVersion } from "mongodb";
import dotenv from 'dotenv'

dotenv.config();

// MongoDB connetion
const uri = `mongodb+srv://${process.env.MONGODB_USER}:${encodeURIComponent(process.env.MONGODB_PSWD)}@${process.env.MONGODB_CLUSTER}/?retryWrites=true&w=majority&appName=AJI`;
const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

let db = null;

export async function connectDB() {
    if (db) return db;

    try {
        await client.connect();
        console.log('MongoDB connected');
        // Send a ping to confirm a successful connection
        await client.db("admin").command({ ping: 1 });

        db = client.db(process.env.MONGODB_DB)
        return db;
    }
    catch (e) {
        console.error('Error while connecting MongoDB: ', e);
        process.exit(1);
    }
}

export function getDB() {
    if (!db) {
        throw new Error('Database is not connected. Try firstly call connect()');
    }

    return db;
}

export { client };