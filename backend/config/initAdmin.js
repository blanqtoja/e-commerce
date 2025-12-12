import User from '../models/user.js';
import dotenv from 'dotenv';
import bcrypt from "bcryptjs";



export async function ensureAdmin() {
    const admin = await User.findOne({ role: "ADMIN" });
    if (!admin) {
        await User.create({
            username: process.env.DEFAULT_ADMIN_USERNAME,
            email: process.env.DEFAULT_ADMIN_EMAIL,
            password: await bcrypt.hash(process.env.DEFAULT_ADMIN_PSWD, 10),
            role: 'ADMIN'
        });
        console.log('Default admin account created');
    }
}
