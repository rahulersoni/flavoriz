import { prisma } from "../../lib/prisma.js";
import { getMediaAssetById } from "../media/media.repository.js";

import {
    findPublicCategories,
    findPublicCategoryBySlug,
    findDashboardCategories,
    findAllCategories,
    findCategoryById,
    findCategoryBySlug,
    findCategoryBySlugExcludingId,
    findDefaultCategory,
    createCategory,
    updateCategory,
    deleteCategoryWithFallback,
} from "./categories.repository.js";

const DEFAULT_CATEGORY_SLUG = "uncategorised";

// --------------------------------------------------
// Helpers
// --------------------------------------------------

async function validateThumbnail(thumbnailId) {
    if (thumbnailId === null || thumbnailId === undefined) {
        return;
    }

    const media = await getMediaAssetById(thumbnailId);

    if (!media) {
        throw createError("Thumbnail image not found.", 404);
    }
}

function createError(message, statusCode = 400) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

function slugify(value) {
    return value
        .toLowerCase()
        .trim()
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

async function generateUniqueSlug(name, db = prisma, excludeId = null) {
    const baseSlug = slugify(name);

    if (!baseSlug) {
        throw createError("A valid category slug could not be generated.");
    }

    let slug = baseSlug;
    let counter = 1;

    while (true) {
        const existingCategory = excludeId
            ? await findCategoryBySlugExcludingId(slug, excludeId, db)
            : await findCategoryBySlug(slug, db);

        if (!existingCategory) {
            return slug;
        }

        counter += 1;
        slug = `${baseSlug}-${counter}`;
    }
}

function buildCategoryTree(categories) {
    const categoryMap = new Map();

    categories.forEach((category) => {
        categoryMap.set(category.id, {
            ...category,
            children: [],
        });
    });

    const tree = [];

    categoryMap.forEach((category) => {
        if (category.parentId && categoryMap.has(category.parentId)) {
            categoryMap.get(category.parentId).children.push(category);
        } else {
            tree.push(category);
        }
    });

    return tree;
}

async function validateParentCategory(parentId, currentCategoryId = null, db = prisma) {
    if (parentId === null || parentId === undefined) {
        return;
    }

    if (currentCategoryId && parentId === currentCategoryId) {
        throw createError("A category cannot be its own parent.");
    }

    const parent = await findCategoryById(parentId, db);

    if (!parent) {
        throw createError("Parent category not found.", 404);
    }

    if (!currentCategoryId) {
        return;
    }

    // Check whether the proposed parent is a descendant
    // of the category being updated.
    const categories = await findAllCategories(db);
    const childrenMap = new Map();

    categories.forEach((category) => {
        if (!childrenMap.has(category.parentId)) {
            childrenMap.set(category.parentId, []);
        }

        childrenMap.get(category.parentId).push(category.id);
    });

    const descendants = new Set();
    const stack = [...(childrenMap.get(currentCategoryId) || [])];

    while (stack.length > 0) {
        const id = stack.pop();

        if (descendants.has(id)) {
            continue;
        }

        descendants.add(id);

        const children = childrenMap.get(id) || [];
        stack.push(...children);
    }

    if (descendants.has(parentId)) {
        throw createError(
            "A category cannot be moved under one of its descendants."
        );
    }
}

// --------------------------------------------------
// Public category services
// --------------------------------------------------

export async function getPublicCategoriesService() {
    return findPublicCategories();
}

export async function getPublicCategoryBySlugService(
    slug,
    pagination = {}
) {
    const category = await findPublicCategoryBySlug(slug, pagination);

    if (!category) {
        throw createError("Category not found.", 404);
    }

    return category;
}

// --------------------------------------------------
// Dashboard category services
// --------------------------------------------------

export async function getDashboardCategoriesService(filters = {}) {
    const result = await findDashboardCategories(filters);

    return {
        ...result,
        tree: buildCategoryTree(await findAllCategories()),
    };
}

export async function getDashboardCategoryByIdService(id) {
    const category = await findCategoryById(id);

    if (!category) {
        throw createError("Category not found.", 404);
    }

    return category;
}

export async function getDashboardCategoryBySlugService(slug) {
    const category = await findCategoryBySlug(slug);

    if (!category) {
        throw createError("Category not found.", 404);
    }

    return category;
}

// --------------------------------------------------
// Create category
// --------------------------------------------------

export async function createCategoryService(data) {

    const { name, slug, description, parentId, thumbnailId } = data;

    await validateParentCategory(parentId);
    await validateThumbnail(thumbnailId);

    const finalSlug = slug ? await generateUniqueSlug(slug) : await generateUniqueSlug(name);

    return createCategory({
        name,
        slug: finalSlug,
        description: description ?? null,
        parentId: parentId ?? null,
        thumbnailId: thumbnailId ?? null,
    });
}

// --------------------------------------------------
// Update category
// --------------------------------------------------

export async function updateCategoryService(id, data) {
    const existingCategory = await findCategoryById(id);

    if (!existingCategory) {
        throw createError("Category not found.", 404);
    }

    if (existingCategory.slug === DEFAULT_CATEGORY_SLUG) {
        throw createError(
            "The default Uncategorised category cannot be modified."
        );
    }

    const updateData = {};

    if (data.name !== undefined) {
        updateData.name = data.name;
    }

    if (data.description !== undefined) {
        updateData.description = data.description;
    }

    if (data.parentId !== undefined) {
        await validateParentCategory(data.parentId, id);
        updateData.parentId = data.parentId;
    }

    if (data.slug !== undefined) {
        updateData.slug = await generateUniqueSlug(data.slug, prisma, id);
    }

    if (data.thumbnailId !== undefined) {
        await validateThumbnail(data.thumbnailId);
        updateData.thumbnailId = data.thumbnailId;
    }

    if (Object.keys(updateData).length === 0) {
        throw createError("No valid category fields were provided.");
    }

    return updateCategory(id, updateData);
}

// --------------------------------------------------
// Delete category
// --------------------------------------------------

export async function deleteCategoryService(id) {
    return prisma.$transaction(async (tx) => {
        const category = await findCategoryById(id, tx);

        if (!category) {
            throw createError("Category not found.", 404);
        }

        if (category.slug === DEFAULT_CATEGORY_SLUG) {
            throw createError(
                "The default Uncategorised category cannot be deleted."
            );
        }

        const defaultCategory = await findDefaultCategory(tx);

        if (!defaultCategory) {
            throw createError(
                "The default Uncategorised category is missing. Please seed it before deleting categories.",
                500
            );
        }

        return deleteCategoryWithFallback(
            id,
            defaultCategory.id,
            tx
        );
    });
}

// --------------------------------------------------
// Recipe category helpers
// --------------------------------------------------

export async function resolveRecipeCategoryIds(categoryIds = [], db = prisma) {
    const uniqueIds = [...new Set(categoryIds)];

    // Recipes without categories are automatically assigned
    // to the default Uncategorised category.
    if (uniqueIds.length === 0) {
        const defaultCategory = await findDefaultCategory(db);

        if (!defaultCategory) {
            throw createError(
                "The default Uncategorised category is missing. Please seed it first.",
                500
            );
        }

        return [defaultCategory.id];
    }

    const existingCategories = await db.category.findMany({
        where: {
            id: {
                in: uniqueIds,
            },
        },
        select: {
            id: true,
        },
    });

    if (existingCategories.length !== uniqueIds.length) {
        throw createError("One or more selected categories do not exist.");
    }

    return uniqueIds;
}
