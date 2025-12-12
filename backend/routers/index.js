import categoryRouter from "./categoryRoutes.js";
import productRouter from "./productRoutes.js";
import orderRouter from "./orderRoutes.js";
import orderStatusRouter from "./orderStatusRoutes.js";
import geminiRouter from "./geminiRoutes.js";
import authRouter from "./authRoutes.js";
import initItemsRouter from "./initItemsRoutes.js";

export default function registerRoutes(app) {
    app.use('/categories', categoryRouter);
    app.use('/products', productRouter);
    app.use('/orders', orderRouter);
    app.use('/status', orderStatusRouter);
    app.use('/gemini', geminiRouter);
    app.use('/auth', authRouter);
    app.use('/init', initItemsRouter);
}