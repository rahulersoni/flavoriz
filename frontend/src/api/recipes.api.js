import api from "./axios.js";

const BASE_URL = "/dashboard/recipes";

/**
 * Get dashboard recipes.
 *
 * Supported filters:
 * page, limit, search, status, authorId,
 * categoryId, tagId, difficulty, orderBy, sortOrder
 */
export const getDashboardRecipes = async (params = {}) => {
    const response = await api.get(BASE_URL, {
        params,
    });

    return response.data;
};

/**
 * Get a dashboard recipe by ID.
 */
export const getDashboardRecipeById = async (id) => {
    const response = await api.get(`${BASE_URL}/${id}`);

    return response.data;
};

/**
 * Get a dashboard recipe by slug.
 */
export const getDashboardRecipeBySlug = async (slug) => {
    const response = await api.get(
        `${BASE_URL}/slug/${encodeURIComponent(slug)}`
    );

    return response.data;
};

/**
 * Create a recipe.
 * Newly created recipes are saved as DRAFT.
 */
export const createRecipe = async (recipeData) => {
    const response = await api.post(BASE_URL, recipeData);

    return response.data;
};

/**
 * Update an existing recipe.
 */
export const updateRecipe = async (id, recipeData) => {
    const response = await api.patch(
        `${BASE_URL}/${id}`,
        recipeData
    );

    return response.data;
};

/**
 * Publish a recipe.
 */
export const publishRecipe = async (id) => {
    const response = await api.patch(
        `${BASE_URL}/${id}/publish`,
        {}
    );

    return response.data;
};

/**
 * Unpublish a recipe.
 */
export const unpublishRecipe = async (id) => {
    const response = await api.patch(
        `${BASE_URL}/${id}/unpublish`,
        {}
    );

    return response.data;
};

/**
 * Soft-delete a recipe.
 */
export const deleteRecipe = async (id) => {
    const response = await api.delete(
        `${BASE_URL}/${id}`
    );

    return response.data;
};
