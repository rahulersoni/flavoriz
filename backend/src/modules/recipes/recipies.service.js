import { prisma } from "../../lib/prisma.js";

import {
    findPublicRecipes,
    findPublicRecipeBySlug,
    findDashboardRecipes,
    findDashboardRecipeById,
    findDashboardRecipeBySlug,
    findRecipeBySlugIncludingDeleted,
    createRecipe,
    updateRecipe,
    replaceRecipeCategories,
    replaceRecipeTags,
    replaceRecipeIngredients,
    replaceRecipeInstructions,
    findCategoriesByIds,
    findTagsBySlugs,
    createTags,
    deleteRecipe,
} from "./recipies.repository.js";


/**
 * Create application error.
 */
function createAppError(statusCode, message) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}


/**
 * Check whether user can manage all recipes.
 */
function canManageAllRecipes(user) {
    return (
        user?.isAdmin === true ||
        user?.permissions?.includes("recipes.manage_all")
    );
}


/**
 * Verify recipe ownership.
 */
function assertRecipeOwnership(recipe, user) {
    if (!recipe) {
        throw createAppError(404, "Recipe not found.");
    }

    if (
        recipe.authorId !== user.id &&
        !canManageAllRecipes(user)
    ) {
        throw createAppError(
            403,
            "You are not authorized to access this recipe."
        );
    }

    return recipe;
}


/**
 * Generate URL-friendly slug.
 */
function generateSlug(value) {
    return value
        .toLowerCase()
        .trim()
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}


/**
 * Generate unique recipe slug.
 */
async function generateUniqueSlug(title, db) {
    const baseSlug = generateSlug(title);

    if (!baseSlug) {
        throw createAppError(
            400,
            "Unable to generate a valid recipe slug."
        );
    }

    let slug = baseSlug;
    let counter = 1;

    while (await findRecipeBySlugIncludingDeleted(slug, db)) {
        slug = `${baseSlug}-${counter}`;
        counter++;
    }

    return slug;
}


/**
 * Calculate estimated reading time.
 */
function calculateReadingTime(content = "") {
    const plainText = content
        .replace(/<[^>]*>/g, " ")
        .trim();

    const words = plainText
        ? plainText.split(/\s+/).length
        : 0;

    return Math.max(1, Math.ceil(words / 200));
}


/**
 * Normalize tags and generate unique slugs.
 */
function normalizeTags(tags = []) {
    const uniqueTags = new Map();

    for (const tag of tags) {
        const name = tag.trim();

        if (!name) continue;

        const slug = generateSlug(name);

        if (slug && !uniqueTags.has(slug)) {
            uniqueTags.set(slug, {
                name,
                slug,
            });
        }
    }

    return [...uniqueTags.values()];
}


/**
 * Resolve existing tags and create missing tags.
 */
async function resolveTags(tags, db) {
    const normalizedTags = normalizeTags(tags);

    if (!normalizedTags.length) {
        return [];
    }

    const slugs = normalizedTags.map((tag) => tag.slug);

    let existingTags = await findTagsBySlugs(slugs, db);

    const existingSlugs = new Set(
        existingTags.map((tag) => tag.slug)
    );

    const missingTags = normalizedTags.filter(
        (tag) => !existingSlugs.has(tag.slug)
    );

    if (missingTags.length) {
        await createTags(missingTags, db);

        // Retrieve existing and newly created tags.
        existingTags = await findTagsBySlugs(slugs, db);
    }

    return existingTags.map((tag) => tag.id);
}


/**
 * Validate category IDs.
 */
async function validateCategories(categoryIds, db) {
    const uniqueIds = [...new Set(categoryIds)];

    if (!uniqueIds.length) {
        return [];
    }

    const categories = await findCategoriesByIds(uniqueIds, db);

    if (categories.length !== uniqueIds.length) {
        throw createAppError(
            400,
            "One or more selected categories do not exist."
        );
    }

    return uniqueIds;
}


/**
 * Normalize and validate pagination.
 */
function normalizePagination({ page, limit }) {
    const parsedPage = Number(page ?? 1);
    const parsedLimit = Number(limit ?? 10);

    if (
        !Number.isInteger(parsedPage) ||
        parsedPage < 1
    ) {
        throw createAppError(400, "Invalid page number.");
    }

    if (
        !Number.isInteger(parsedLimit) ||
        parsedLimit < 1
    ) {
        throw createAppError(400, "Invalid page limit.");
    }

    return {
        page: parsedPage,
        limit: Math.min(parsedLimit, 100),
    };
}


/**
 * Normalize optional numeric filter.
 */
function normalizeOptionalId(value, fieldName) {
    if (value === undefined || value === null || value === "") {
        return undefined;
    }

    const id = Number(value);

    if (!Number.isInteger(id) || id < 1) {
        throw createAppError(400, `Invalid ${fieldName}.`);
    }

    return id;
}


/**
 * Prepare recipe listing filters.
 */
function normalizeListingFilters(filters, allowedOrderFields, defaultOrder) {
    const pagination = normalizePagination(filters);

    const orderBy = filters.orderBy ?? defaultOrder;
    const sortOrder = filters.sortOrder ?? "desc";

    if (!allowedOrderFields.includes(orderBy)) {
        throw createAppError(400, "Invalid sorting field.");
    }

    if (!["asc", "desc"].includes(sortOrder)) {
        throw createAppError(400, "Invalid sorting order.");
    }

    return {
        ...pagination,
        search: filters.search?.trim() || undefined,
        categoryId: normalizeOptionalId(filters.categoryId, "category ID"),
        tagId: normalizeOptionalId(filters.tagId, "tag ID"),
        difficulty: filters.difficulty || undefined,
        orderBy,
        sortOrder,
    };
}


/**
 * PUBLIC API
 */


/**
 * Get published recipes.
 */
export async function getPublicRecipesService(filters = {}) {
    const normalizedFilters = normalizeListingFilters(
        filters,
        ["publishedAt", "createdAt", "title"],
        "publishedAt"
    );

    return findPublicRecipes(normalizedFilters);
}


/**
 * Get a published recipe by slug.
 */
export async function getPublicRecipeBySlugService(slug) {
    const recipe = await findPublicRecipeBySlug(slug);

    if (!recipe) {
        throw createAppError(404, "Recipe not found.");
    }

    return recipe;
}


/**
 * DASHBOARD API
 */


/**
 * Get dashboard recipes.
 */
export async function getDashboardRecipesService(filters = {}, user) {
    const normalizedFilters = normalizeListingFilters(
        filters,
        ["createdAt", "updatedAt", "title", "publishedAt"],
        "createdAt"
    );

    const status = filters.status || undefined;

    if (
        status !== undefined &&
        !["DRAFT", "PUBLISHED"].includes(status)
    ) {
        throw createAppError(400, "Invalid recipe status.");
    }

    const authorId = normalizeOptionalId(
        filters.authorId,
        "author ID"
    );

    return findDashboardRecipes({
        ...normalizedFilters,
        status,
        authorId,
        userId: user.id,
        canManageAll: canManageAllRecipes(user),
    });
}


/**
 * Get dashboard recipe by ID.
 */
export async function getDashboardRecipeByIdService(id, user) {
    const recipe = await findDashboardRecipeById(id);

    return assertRecipeOwnership(recipe, user);
}


/**
 * Get dashboard recipe by slug.
 */
export async function getDashboardRecipeBySlugService(slug, user) {
    const recipe = await findDashboardRecipeBySlug(slug);

    return assertRecipeOwnership(recipe, user);
}


/**
 * Create a recipe.
 */
export async function createRecipeService(data, user) {
    return prisma.$transaction(async (tx) => {

        const categoryIds = await validateCategories(
            data.categoryIds ?? [],
            tx
        );

        const tagIds = await resolveTags(
            data.tags ?? [],
            tx
        );

        const slug = await generateUniqueSlug(data.title, tx);

        const recipeContent = data.content ?? "";

        const readingContent = [data.description ?? "", recipeContent].join(" ");

        const recipe = await createRecipe({
            title: data.title,
            slug,
            description: data.description ?? null,
            content: recipeContent,
            authorId: user.id,
            featuredImageId: data.featuredImageId ?? null,
            recipePdfUrl: data.recipePdfUrl ?? null,
            servings: data.servings ?? null,
            prepTime: data.prepTime ?? null,
            cookTime: data.cookTime ?? null,
            difficulty: data.difficulty ?? null,
            readingTime: calculateReadingTime(readingContent),
            status: "DRAFT",
        }, tx);

        await replaceRecipeCategories(
            recipe.id,
            categoryIds,
            tx
        );

        await replaceRecipeTags(
            recipe.id,
            tagIds,
            tx
        );

        await replaceRecipeIngredients(
            recipe.id,
            data.ingredients ?? [],
            tx
        );

        await replaceRecipeInstructions(
            recipe.id,
            data.instructions ?? [],
            tx
        );

        return findDashboardRecipeById(recipe.id, tx);
    });
}


/**
 * Update a recipe.
 */
export async function updateRecipeService(id, data, user) {
    return prisma.$transaction(async (tx) => {

        const existingRecipe = await findDashboardRecipeById(id, tx);

        assertRecipeOwnership(existingRecipe, user);

        const updateData = {};

        if (data.title !== undefined) {
            updateData.title = data.title;

            if (data.title !== existingRecipe.title) {
                updateData.slug = await generateUniqueSlug(
                    data.title,
                    tx
                );
            }
        }

        const scalarFields = [
            "description",
            "content",
            "servings",
            "prepTime",
            "cookTime",
            "difficulty",
            "featuredImageId",
            "recipePdfUrl",
        ];

        for (const field of scalarFields) {
            if (data[field] !== undefined) {
                updateData[field] = data[field];
            }
        }

        if (data.content !== undefined) {
            const recipeContent = data.content ?? "";
            const readingContent = [data.description ?? "", recipeContent].join(" ");
            updateData.readingTime = calculateReadingTime(readingContent);
        }

        if (Object.keys(updateData).length) {
            await updateRecipe(id, updateData, tx);
        }

        if (data.categoryIds !== undefined) {
            const categoryIds = await validateCategories(
                data.categoryIds,
                tx
            );

            await replaceRecipeCategories(
                id,
                categoryIds,
                tx
            );
        }

        if (data.tags !== undefined) {
            const tagIds = await resolveTags(data.tags, tx);

            await replaceRecipeTags(
                id,
                tagIds,
                tx
            );
        }

        if (data.ingredients !== undefined) {
            await replaceRecipeIngredients(
                id,
                data.ingredients,
                tx
            );
        }

        if (data.instructions !== undefined) {
            await replaceRecipeInstructions(
                id,
                data.instructions,
                tx
            );
        }

        return findDashboardRecipeById(id, tx);
    });
}


/**
 * Publish a recipe.
 */
export async function publishRecipeService(id, user) {
    const recipe = await findDashboardRecipeById(id);

    assertRecipeOwnership(recipe, user);

    return updateRecipe(id, {
        status: "PUBLISHED",
        publishedAt: recipe.publishedAt ?? new Date(),
    });
}


/**
 * Unpublish a recipe.
 */
export async function unpublishRecipeService(id, user) {
    const recipe = await findDashboardRecipeById(id);

    assertRecipeOwnership(recipe, user);

    return updateRecipe(id, {
        status: "DRAFT",
        publishedAt: null,
    });
}


/**
 * Soft-delete a recipe.
 */
export async function deleteRecipeService(id, user) {
    const recipe = await findDashboardRecipeById(id);

    assertRecipeOwnership(recipe, user);

    return deleteRecipe(id);
}
