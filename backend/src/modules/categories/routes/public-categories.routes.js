import { Router } from "express";

import { getPublicCategoriesController, getPublicCategoryBySlugController } from "../categories.controller.js";

import { publicCategoryRequestSchema } from "../categories.schemas.js";

import { validate } from "../../../middleware/validate.middleware.js";

const router = Router();

// GET /api/v1/categories
router.get("/", getPublicCategoriesController);

// GET /api/v1/categories/:slug
router.get("/:slug", validate(publicCategoryRequestSchema), getPublicCategoryBySlugController);

export default router;
