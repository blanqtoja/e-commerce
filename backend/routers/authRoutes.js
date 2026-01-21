import { Router } from "express";

import { login, register, getCurrentUser } from "../controllers/authController.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";
import { registerAdminUser, getAdmins, getUsers, getClients } from "../controllers/authController.js";

const authRouter = Router();

authRouter.post('/login', login);
authRouter.post('/register', register);
authRouter.get('/me', authenticate, getCurrentUser);

// routes only for admin
authRouter.post('/register-admin', authenticate, requireAdmin, registerAdminUser);
authRouter.get('/get-admins', authenticate, requireAdmin, getAdmins);
authRouter.get('/get-clients', authenticate, requireAdmin, getClients);
// get all users regardless of the role
authRouter.get('/get-users', authenticate, requireAdmin, getUsers);

export default authRouter;