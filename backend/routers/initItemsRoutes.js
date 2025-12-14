import { Router } from "express";
import { clearAllData, initItems} from "../controllers/initItemsController.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const initItemsRouter = Router();

initItemsRouter.post('/seed-products', authenticate, requireAdmin, initProducts);
initItemsRouter.post('/seed', authenticate, requireAdmin, initItems);
initItemsRouter.post('/clear', authenticate, requireAdmin, clearAllData);

export default initItemsRouter;