import {
    // Public services
    getPublicRecipesService,
    getPublicRecipeBySlugService,

    // Dashboard services
    createRecipeService,
    getDashboardRecipesService,
    getDashboardRecipeByIdService,
    getDashboardRecipeBySlugService,
    updateRecipeService,
    publishRecipeService,
    unpublishRecipeService,
    deleteRecipeService,
} from "./recipies.service.js";


/**
 * PUBLIC RECIPES
 */


/**
 * GET /api/v1/recipes
 */
export async function getPublicRecipesController(req, res, next) {
    try {
        const result = await getPublicRecipesService(req.query);

        return res.status(200).json({
            success: true,
            data: result.recipes,
            pagination: {
                total: result.total,
                page: result.page,
                limit: result.limit,
                totalPages: result.totalPages,
            },
        });

    } catch (error) {
        return next(error);
    }
}


/**
 * GET /api/v1/recipes/:slug
 */
export async function getPublicRecipeBySlugController(req, res, next) {
    try {
        const recipe = await getPublicRecipeBySlugService(
            req.validatedData.params.slug
        );

        return res.status(200).json({
            success: true,
            data: recipe,
        });

    } catch (error) {
        return next(error);
    }
}


/**
 * DASHBOARD RECIPES
 */


/**
 * POST /api/v1/dashboard/recipes
 */
export async function createRecipeController(req, res, next) {
    try {
        const recipe = await createRecipeService(
            req.validatedData.body,
            req.user
        );

        return res.status(201).json({
            success: true,
            message: "Recipe created successfully.",
            data: recipe,
        });

    } catch (error) {
        return next(error);
    }
}


/**
 * GET /api/v1/dashboard/recipes
 */
export async function getDashboardRecipesController(req, res, next) {
    try {
        const result = await getDashboardRecipesService(
            req.query,
            req.user
        );

        return res.status(200).json({
            success: true,
            data: result.recipes,
            pagination: {
                total: result.total,
                page: result.page,
                limit: result.limit,
                totalPages: result.totalPages,
            },
        });

    } catch (error) {
        return next(error);
    }
}


/**
 * GET /api/v1/dashboard/recipes/:id
 */
export async function getDashboardRecipeByIdController(req, res, next) {
    try {
        const recipe = await getDashboardRecipeByIdService(
            req.validatedData.params.id,
            req.user
        );

        return res.status(200).json({
            success: true,
            data: recipe,
        });

    } catch (error) {
        return next(error);
    }
}


/**
 * GET /api/v1/dashboard/recipes/slug/:slug
 */
export async function getDashboardRecipeBySlugController(req, res, next) {
    try {
        const recipe = await getDashboardRecipeBySlugService(
            req.validatedData.params.slug,
            req.user
        );

        return res.status(200).json({
            success: true,
            data: recipe,
        });

    } catch (error) {
        return next(error);
    }
}


/**
 * PATCH /api/v1/dashboard/recipes/:id
 */
export async function updateRecipeController(req, res, next) {
    try {
        const { id } = req.validatedData.params;
        const { body } = req.validatedData;

        const recipe = await updateRecipeService(
            id,
            body,
            req.user
        );

        return res.status(200).json({
            success: true,
            message: "Recipe updated successfully.",
            data: recipe,
        });

    } catch (error) {
        return next(error);
    }
}


/**
 * PATCH /api/v1/dashboard/recipes/:id/publish
 */
export async function publishRecipeController(req, res, next) {
    try {
        const recipe = await publishRecipeService(
            req.validatedData.params.id,
            req.user
        );

        return res.status(200).json({
            success: true,
            message: "Recipe published successfully.",
            data: recipe,
        });

    } catch (error) {
        return next(error);
    }
}


/**
 * PATCH /api/v1/dashboard/recipes/:id/unpublish
 */
export async function unpublishRecipeController(req, res, next) {
    try {
        const recipe = await unpublishRecipeService(
            req.validatedData.params.id,
            req.user
        );

        return res.status(200).json({
            success: true,
            message: "Recipe unpublished successfully.",
            data: recipe,
        });

    } catch (error) {
        return next(error);
    }
}


/**
 * DELETE /api/v1/dashboard/recipes/:id
 */
export async function deleteRecipeController(req, res, next) {
    try {
        await deleteRecipeService(
            req.validatedData.params.id,
            req.user
        );

        return res.status(200).json({
            success: true,
            message: "Recipe deleted successfully.",
        });

    } catch (error) {
        return next(error);
    }
}
