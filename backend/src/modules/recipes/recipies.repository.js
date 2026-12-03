import { prisma } from "../../lib/prisma.js";

/**
 * Shared recipe relations.
 */
const recipeRelations = {
    categories: {
        include: {
            category: true,
        },
    },

    tags: {
        include: {
            tag: true,
        },
    },

    ingredients: {
        orderBy: {
            position: "asc",
        },
    },

    instructions: {
        orderBy: {
            position: "asc",
        },
    },

    featuredImage: true,
};


/**
 * Find a public recipe by slug.
 * Only published and non-deleted recipes.
 */
export async function findPublicRecipeBySlug(slug, db = prisma) {
    return db.recipe.findFirst({
        where: {
            slug,
            status: "PUBLISHED",
            deletedAt: null,
        },
        include: recipeRelations,
    });
}


/**
 * Get public recipes with pagination and filters.
 */
export async function findPublicRecipes({
    page = 1,
    limit = 10,
    search,
    categoryId,
    tagId,
    difficulty,
    orderBy = "publishedAt",
    sortOrder = "desc",
} = {}, db = prisma) {

    const conditions = [
        {
            status: "PUBLISHED",
            deletedAt: null,
        },
    ];

    if (search) {
        conditions.push({
            OR: [
                {
                    title: {
                        contains: search,
                    },
                },
                {
                    description: {
                        contains: search,
                    },
                },
            ],
        });
    }

    if (categoryId) {
        conditions.push({
            categories: {
                some: {
                    categoryId,
                },
            },
        });
    }

    if (tagId) {
        conditions.push({
            tags: {
                some: {
                    tagId,
                },
            },
        });
    }

    if (difficulty) {
        conditions.push({
            difficulty,
        });
    }

    const where = {
        AND: conditions,
    };

    const skip = (page - 1) * limit;

    const [recipes, total] = await Promise.all([
        db.recipe.findMany({
            where,
            skip,
            take: limit,
            orderBy: {
                [orderBy]: sortOrder,
            },
            include: recipeRelations,
        }),

        db.recipe.count({ where }),
    ]);

    return {
        recipes,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
    };
}


/**
 * Find a dashboard recipe by ID.
 * Includes drafts and published recipes.
 */
export async function findDashboardRecipeById(id, db = prisma) {
    return db.recipe.findFirst({
        where: {
            id,
            deletedAt: null,
        },
        include: recipeRelations,
    });
}


/**
 * Find a dashboard recipe by slug.
 * Includes drafts and published recipes.
 */
export async function findDashboardRecipeBySlug(slug, db = prisma) {
    return db.recipe.findFirst({
        where: {
            slug,
            deletedAt: null,
        },
        include: recipeRelations,
    });
}


/**
 * Get dashboard recipes with pagination and filters.
 *
 * canManageAll determines whether all authors' recipes
 * can be included.
 */
export async function findDashboardRecipes({
    page = 1,
    limit = 10,
    search,
    status,
    authorId,
    categoryId,
    tagId,
    difficulty,
    orderBy = "createdAt",
    sortOrder = "desc",
    userId,
    canManageAll = false,
} = {}, db = prisma) {

    const conditions = [
        {
            deletedAt: null,
        },
    ];

    // Restrict authors to their own recipes.
    if (!canManageAll) {
        conditions.push({
            authorId: userId,
        });
    } else if (authorId) {
        // Managers can filter recipes by author.
        conditions.push({
            authorId,
        });
    }

    if (status) {
        conditions.push({
            status,
        });
    }

    if (search) {
        conditions.push({
            OR: [
                {
                    title: {
                        contains: search,
                    },
                },
                {
                    description: {
                        contains: search,
                    },
                },
            ],
        });
    }

    if (categoryId) {
        conditions.push({
            categories: {
                some: {
                    categoryId,
                },
            },
        });
    }

    if (tagId) {
        conditions.push({
            tags: {
                some: {
                    tagId,
                },
            },
        });
    }

    if (difficulty) {
        conditions.push({
            difficulty,
        });
    }

    const where = {
        AND: conditions,
    };

    const skip = (page - 1) * limit;

    const [recipes, total] = await Promise.all([
        db.recipe.findMany({
            where,
            skip,
            take: limit,
            orderBy: {
                [orderBy]: sortOrder,
            },
            include: recipeRelations,
        }),

        db.recipe.count({ where }),
    ]);

    return {
        recipes,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
    };
}


/**
 * Check whether a recipe slug exists.
 * Includes soft-deleted recipes because slugs are unique.
 */
export async function findRecipeBySlugIncludingDeleted(slug, db = prisma) {
    return db.recipe.findUnique({
        where: {
            slug,
        },
        select: {
            id: true,
            slug: true,
        },
    });
}


/**
 * Create a recipe.
 */
export async function createRecipe(data, db = prisma) {
    return db.recipe.create({
        data,
    });
}


/**
 * Update recipe scalar fields.
 */
export async function updateRecipe(id, data, db = prisma) {
    return db.recipe.update({
        where: {
            id,
        },
        data,
    });
}


/**
 * Replace recipe categories.
 */
export async function replaceRecipeCategories(
    recipeId,
    categoryIds,
    db = prisma
) {
    await db.recipeCategory.deleteMany({
        where: {
            recipeId,
        },
    });

    if (!categoryIds.length) return;

    return db.recipeCategory.createMany({
        data: categoryIds.map((categoryId) => ({
            recipeId,
            categoryId,
        })),
        skipDuplicates: true,
    });
}


/**
 * Replace recipe tags.
 */
export async function replaceRecipeTags(
    recipeId,
    tagIds,
    db = prisma
) {
    await db.recipeTag.deleteMany({
        where: {
            recipeId,
        },
    });

    if (!tagIds.length) return;

    return db.recipeTag.createMany({
        data: tagIds.map((tagId) => ({
            recipeId,
            tagId,
        })),
        skipDuplicates: true,
    });
}


/**
 * Replace recipe ingredients.
 */
export async function replaceRecipeIngredients(
    recipeId,
    ingredients,
    db = prisma
) {
    await db.recipeIngredient.deleteMany({
        where: {
            recipeId,
        },
    });

    if (!ingredients.length) return;

    return db.recipeIngredient.createMany({
        data: ingredients.map((ingredient, index) => ({
            recipeId,
            name: ingredient.name,
            quantity: ingredient.quantity ?? null,
            unit: ingredient.unit ?? null,
            notes: ingredient.notes ?? null,
            position: index,
        })),
    });
}


/**
 * Replace recipe instructions.
 */
export async function replaceRecipeInstructions(
    recipeId,
    instructions,
    db = prisma
) {
    await db.recipeInstruction.deleteMany({
        where: {
            recipeId,
        },
    });

    if (!instructions.length) return;

    return db.recipeInstruction.createMany({
        data: instructions.map((instruction, index) => ({
            recipeId,
            title: instruction.title ?? null,
            content: instruction.content,
            imageId: instruction.imageId ?? null,
            position: index,
        })),
    });
}


/**
 * Find categories by IDs.
 */
export async function findCategoriesByIds(ids, db = prisma) {
    return db.category.findMany({
        where: {
            id: {
                in: ids,
            },
        },
        select: {
            id: true,
            name: true,
            slug: true,
        },
    });
}


/**
 * Find tags by slugs.
 */
export async function findTagsBySlugs(slugs, db = prisma) {
    return db.tag.findMany({
        where: {
            slug: {
                in: slugs,
            },
        },
    });
}


/**
 * Create missing tags.
 */
export async function createTags(tags, db = prisma) {
    return db.tag.createMany({
        data: tags,
        skipDuplicates: true,
    });
}


/**
 * Soft-delete a recipe.
 */
export async function deleteRecipe(id, db = prisma) {
    return db.recipe.update({
        where: {
            id,
        },
        data: {
            deletedAt: new Date(),
        },
    });
}
