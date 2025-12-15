import { Router } from "express";
import { clearAllData, initItemsFromJSON, initProductsFromJSON} from "../controllers/initItemsController.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const initItemsRouter = Router();

initItemsRouter.post('/seed-products', authenticate, requireAdmin, initProductsFromJSON);
initItemsRouter.post('/seed', authenticate, requireAdmin, initItemsFromJSON);
initItemsRouter.post('/clear', authenticate, requireAdmin, clearAllData);

export default initItemsRouter;