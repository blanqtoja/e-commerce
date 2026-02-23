import categoryRouter from "./categoryRoutes.js";
import productRouter from "./productRoutes.js";
import orderRouter from "./orderRoutes.js";
import geminiRouter from "./geminiRoutes.js";
import authRouter from "./authRoutes.js";
import initItemsRouter from "./initItemsRoutes.js";
import searchRouter from "./search.router.js";

export default function registerRoutes(app) {
    app.use('/categories', categoryRouter);
    app.use('/products', productRouter);
    app.use('/orders', orderRouter);
    app.use('/gemini', geminiRouter);
    app.use('/auth', authRouter);
    app.use('/init', initItemsRouter);
    app.use('/search', searchRouter);
}