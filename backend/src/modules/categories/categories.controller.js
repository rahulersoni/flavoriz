import {
    getPublicCategoriesService,
    getPublicCategoryBySlugService,
    getDashboardCategoriesService,
    getDashboardCategoryByIdService,
    getDashboardCategoryBySlugService,
    createCategoryService,
    updateCategoryService,
    deleteCategoryService,
} from "./categories.service.js";

// --------------------------------------------------
// Public controllers
// --------------------------------------------------

export async function getPublicCategoriesController(req, res, next) {
    try {
        const categories = await getPublicCategoriesService();

        return res.status(200).json({
            success: true,
            data: categories,
        });
    } catch (error) {
        next(error);
    }
}

export async function getPublicCategoryBySlugController(req, res, next) {
    try {
        const { slug } = req.validatedData.params;
        const { page, limit } = req.validatedData.query;

        const category = await getPublicCategoryBySlugService(slug, {
            page,
            limit,
        });

        return res.status(200).json({
            success: true,
            data: category,
        });
    } catch (error) {
        next(error);
    }
}

// --------------------------------------------------
// Dashboard controllers
// --------------------------------------------------

export async function getDashboardCategoriesController(req, res, next) {
    try {
        const filters = req.validatedData.query;

        const result = await getDashboardCategoriesService(filters);

        return res.status(200).json({
            success: true,
            data: result.categories,
            tree: result.tree,
            pagination: result.pagination,
        });
    } catch (error) {
        next(error);
    }
}

export async function getDashboardCategoryByIdController(req, res, next) {
    try {
        const { id } = req.validatedData.params;

        const category = await getDashboardCategoryByIdService(id);

        return res.status(200).json({
            success: true,
            data: category,
        });
    } catch (error) {
        next(error);
    }
}

export async function getDashboardCategoryBySlugController(req, res, next) {
    try {
        const { slug } = req.validatedData.params;

        const category = await getDashboardCategoryBySlugService(slug);

        return res.status(200).json({
            success: true,
            data: category,
        });
    } catch (error) {
        next(error);
    }
}

export async function createCategoryController(req, res, next) {
    try {
        const category = await createCategoryService(
            req.validatedData.body
        );

        return res.status(201).json({
            success: true,
            message: "Category created successfully.",
            data: category,
        });
    } catch (error) {
        next(error);
    }
}

export async function updateCategoryController(req, res, next) {
    try {
        const { id } = req.validatedData.params;
        const data = req.validatedData.body;

        const category = await updateCategoryService(id, data);

        return res.status(200).json({
            success: true,
            message: "Category updated successfully.",
            data: category,
        });
    } catch (error) {
        next(error);
    }
}

export async function deleteCategoryController(req, res, next) {
    try {
        const { id } = req.validatedData.params;

        await deleteCategoryService(id);

        return res.status(200).json({
            success: true,
            message: "Category deleted successfully.",
        });
    } catch (error) {
        next(error);
    }
}
