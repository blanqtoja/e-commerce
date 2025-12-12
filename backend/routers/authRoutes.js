import { Router } from "express";

import { login, register } from "../controllers/authController.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";
import { registerAdminUser, listAdmins, listUsers, listClients } from "../controllers/authController.js";

const authRouter = Router();

authRouter.post('/login', login);
authRouter.post('/register', register);

// routes only for admin
authRouter.post('/register-admin', authenticate, requireAdmin, registerAdminUser);
authRouter.get('/get-admins', authenticate, requireAdmin, listAdmins);
authRouter.get('/get-clients', authenticate, requireAdmin, listClients);
// get all users regardless of the role
authRouter.get('/get-users', authenticate, requireAdmin, listUsers);

export default authRouter;