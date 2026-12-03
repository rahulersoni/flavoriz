import { Router } from "express";

import { getPublicRecipesController, getPublicRecipeBySlugController } from "../recipies.controller.js";
import { validate } from "../../../middleware/validate.middleware.js";
import { recipeSlugParamsSchema } from "../recipies.schemas.js";

const router = Router();

/**
 * Get all published recipes.
 * GET /api/v1/recipes
 */
router.get("/", getPublicRecipesController);

/**
 * Get a published recipe by slug.
 * GET /api/v1/recipes/:slug
 */
router.get("/:slug", validate(recipeSlugParamsSchema), getPublicRecipeBySlugController);

export default router;
