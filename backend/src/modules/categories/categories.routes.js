import { Router } from "express";
import publicCategoriesRoutes from "./routes/public-categories.routes.js";
import dashboardCategoriesRoutes from "./routes/dashboard-categories.routes.js";

const router = Router();
router.use("/", publicCategoriesRoutes);
router.use("/dashboard/categories", dashboardCategoriesRoutes);

export default router;