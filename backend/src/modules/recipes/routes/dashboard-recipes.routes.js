import { Router } from "express";

import { authenticate } from "../../../middleware/auth.middleware.js";
import { requirePermission } from "../../../middleware/permission.middleware.js";
import { validate } from "../../../middleware/validate.middleware.js";

import {
    createRecipeSchema,
    updateRecipeRequestSchema,
    recipeIdParamsSchema,
    recipeSlugParamsSchema,
} from "../recipies.schemas.js";

import {
    createRecipeController,
    getDashboardRecipesController,
    getDashboardRecipeByIdController,
    getDashboardRecipeBySlugController,
    updateRecipeController,
    publishRecipeController,
    unpublishRecipeController,
    deleteRecipeController,
} from "../recipies.controller.js";

const router = Router();


/**
 * Create recipe.
 */
router.post(
    "/",
    authenticate,
    requirePermission("recipes.create"),
    validate(createRecipeSchema),
    createRecipeController
);


/**
 * Get dashboard recipes.
 */
router.get(
    "/",
    authenticate,
    requirePermission("recipes.read"),
    getDashboardRecipesController
);


/**
 * Get recipe by slug.
 */
router.get(
    "/slug/:slug",
    authenticate,
    requirePermission("recipes.read"),
    validate(recipeSlugParamsSchema),
    getDashboardRecipeBySlugController
);


/**
 * Get recipe by ID.
 */
router.get(
    "/:id",
    authenticate,
    requirePermission("recipes.read"),
    validate(recipeIdParamsSchema),
    getDashboardRecipeByIdController
);


/**
 * Update recipe.
 */
router.patch(
    "/:id",
    authenticate,
    requirePermission("recipes.update"),
    validate(updateRecipeRequestSchema),
    updateRecipeController
);


/**
 * Publish recipe.
 */
router.patch(
    "/:id/publish",
    authenticate,
    requirePermission("recipes.publish"),
    validate(recipeIdParamsSchema),
    publishRecipeController
);


/**
 * Unpublish recipe.
 */
router.patch(
    "/:id/unpublish",
    authenticate,
    requirePermission("recipes.publish"),
    validate(recipeIdParamsSchema),
    unpublishRecipeController
);


/**
 * Delete recipe.
 */
router.delete(
    "/:id",
    authenticate,
    requirePermission("recipes.delete"),
    validate(recipeIdParamsSchema),
    deleteRecipeController
);


export default router;
