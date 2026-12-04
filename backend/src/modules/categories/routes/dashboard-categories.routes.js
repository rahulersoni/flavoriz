import { Router } from "express";

import {
    getDashboardCategoriesController,
    getDashboardCategoryByIdController,
    getDashboardCategoryBySlugController,
    createCategoryController,
    updateCategoryController,
    deleteCategoryController,
} from "../categories.controller.js";

import {
    createCategorySchema,
    updateCategorySchema,
    categoryIdParamsSchema,
    categorySlugParamsSchema,
    dashboardCategoriesQuerySchema,
} from "../categories.schemas.js";

import { authenticate } from "../../../middleware/auth.middleware.js";
import { requirePermission } from "../../../middleware/permission.middleware.js";
import { validate } from "../../../middleware/validate.middleware.js";

const router = Router();

router.use(authenticate);

// GET /api/v1/dashboard/categories
router.get("/", requirePermission("categories.read"), validate(dashboardCategoriesQuerySchema), getDashboardCategoriesController);

// GET /api/v1/dashboard/categories/slug/:slug
router.get("/slug/:slug", requirePermission("categories.read"), validate(categorySlugParamsSchema), getDashboardCategoryBySlugController);

// GET /api/v1/dashboard/categories/:id
router.get("/:id", requirePermission("categories.read"), validate(categoryIdParamsSchema), getDashboardCategoryByIdController);

// POST /api/v1/dashboard/categories
router.post("/", requirePermission("categories.create"), validate(createCategorySchema), createCategoryController);

// PATCH /api/v1/dashboard/categories/:id
router.patch("/:id", requirePermission("categories.update"), validate(updateCategorySchema), updateCategoryController);

// DELETE /api/v1/dashboard/categories/:id
router.delete("/:id", requirePermission("categories.delete"), validate(categoryIdParamsSchema), deleteCategoryController);

export default router;
