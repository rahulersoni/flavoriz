import { prisma } from "../../lib/prisma.js";

// --------------------------------------------------
// Shared category relations
// --------------------------------------------------


const categoryRelations = {
    parent: {
        select: {
            id: true,
            name: true,
            slug: true,
        },
    },
    children: {
        select: {
            id: true,
            name: true,
            slug: true,
            parentId: true,
        },
        orderBy: {
            name: "asc",
        },
    },
    thumbnail: {
        select: {
            id: true,
            url: true,
            storageKey: true,
            originalName: true,
            mimeType: true,
            altText: true,
        },
    },
};

// --------------------------------------------------
// Public queries
// --------------------------------------------------

export async function findPublicCategories(db = prisma) {
    return db.category.findMany({
        include: categoryRelations,
        orderBy: {
            name: "asc",
        },
    });
}

export async function findPublicCategoryBySlug(
    slug,
    { page = 1, limit = 12 } = {},
    db = prisma
) {
    const skip = (page - 1) * limit;

    const category = await db.category.findUnique({
        where: { slug },
        include: {
            ...categoryRelations,
            recipes: {
                where: {
                    recipe: {
                        status: "PUBLISHED",
                        deletedAt: null,
                    },
                },
                orderBy: {
                    recipe: {
                        publishedAt: "desc",
                    },
                },
                skip,
                take: limit,
                include: {
                    recipe: {
                        select: {
                            id: true,
                            title: true,
                            slug: true,
                            description: true,
                            servings: true,
                            prepTime: true,
                            cookTime: true,
                            difficulty: true,
                            featuredImageId: true,
                            publishedAt: true,
                        },
                    },
                },
            },
        },
    });

    if (!category) {
        return null;
    }

    const total = await db.recipeCategory.count({
        where: {
            categoryId: category.id,
            recipe: {
                status: "PUBLISHED",
                deletedAt: null,
            },
        },
    });

    const { recipes, ...categoryData } = category;

    return {
        ...categoryData,
        posts: recipes.map((item) => item.recipe),
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        },
    };
}

// --------------------------------------------------
// Dashboard queries
// --------------------------------------------------

export async function findDashboardCategories(
    {
        page = 1,
        limit = 10,
        search,
        parentId,
        sortBy = "name",
        sortOrder = "asc",
    } = {},
    db = prisma
) {
    const skip = (page - 1) * limit;

    const where = {};

    if (search) {
        where.OR = [
            {
                name: {
                    contains: search,
                },
            },
            {
                slug: {
                    contains: search,
                },
            },
        ];
    }

    // undefined = no parent filter
    // null = top-level categories only
    // number = categories under a specific parent
    if (parentId !== undefined) {
        where.parentId = parentId;
    }

    const [categories, total] = await db.$transaction([
        db.category.findMany({
            where,
            include: {
                ...categoryRelations,
                _count: {
                    select: {
                        recipes: true,
                        children: true,
                    },
                },
            },
            orderBy: {
                [sortBy]: sortOrder,
            },
            skip,
            take: limit,
        }),

        db.category.count({ where }),
    ]);

    return {
        categories,
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        },
    };
}

export async function findAllCategories(db = prisma) {
    return db.category.findMany({
        select: {
            id: true,
            parentId: true,
            name: true,
            slug: true,
        },
        orderBy: {
            name: "asc",
        },
    });
}

// --------------------------------------------------
// Single category queries
// --------------------------------------------------

export async function findCategoryById(id, db = prisma) {
    return db.category.findUnique({
        where: { id },
        include: categoryRelations,
    });
}

export async function findCategoryBySlug(slug, db = prisma) {
    return db.category.findUnique({
        where: { slug },
        include: categoryRelations,
    });
}

export async function findCategoryBySlugExcludingId(
    slug,
    id,
    db = prisma
) {
    return db.category.findFirst({
        where: {
            slug,
            NOT: {
                id,
            },
        },
    });
}

export async function findDefaultCategory(db = prisma) {
    return db.category.findUnique({
        where: {
            slug: "uncategorised",
        },
    });
}

// --------------------------------------------------
// Create and update
// --------------------------------------------------

export async function createCategory(data, db = prisma) {
    return db.category.create({
        data,
        include: categoryRelations,
    });
}

export async function updateCategory(id, data, db = prisma) {
    return db.category.update({
        where: { id },
        data,
        include: categoryRelations,
    });
}

// --------------------------------------------------
// Category deletion
// --------------------------------------------------

export async function deleteCategoryWithFallback(
    categoryId,
    defaultCategoryId,
    db = prisma
) {
    // Find all recipes currently assigned to this category.
    const categoryRecipes = await db.recipeCategory.findMany({
        where: {
            categoryId,
        },
        select: {
            recipeId: true,
        },
    });

    const affectedRecipeIds = [
        ...new Set(categoryRecipes.map((item) => item.recipeId)),
    ];

    // Preserve child categories by moving them to the deleted
    // category's parent. If it was top-level, they become top-level.
    const category = await db.category.findUnique({
        where: {
            id: categoryId,
        },
        select: {
            parentId: true,
        },
    });

    if (!category) {
        return null;
    }

    await db.category.updateMany({
        where: {
            parentId: categoryId,
        },
        data: {
            parentId: category.parentId,
        },
    });

    // Remove only the deleted category's recipe assignments.
    await db.recipeCategory.deleteMany({
        where: {
            categoryId,
        },
    });

    if (affectedRecipeIds.length > 0) {
        // Find recipes that still have another category assigned.
        const recipesWithCategories = await db.recipeCategory.findMany({
            where: {
                recipeId: {
                    in: affectedRecipeIds,
                },
            },
            select: {
                recipeId: true,
            },
            distinct: ["recipeId"],
        });

        const recipesWithCategoriesSet = new Set(
            recipesWithCategories.map((item) => item.recipeId)
        );

        // Only recipes without any remaining category need fallback.
        const recipesWithoutCategories = affectedRecipeIds.filter(
            (recipeId) => !recipesWithCategoriesSet.has(recipeId)
        );

        if (recipesWithoutCategories.length > 0) {
            await db.recipeCategory.createMany({
                data: recipesWithoutCategories.map((recipeId) => ({
                    recipeId,
                    categoryId: defaultCategoryId,
                })),
                skipDuplicates: true,
            });
        }
    }

    // Finally delete the category itself.
    return db.category.delete({
        where: {
            id: categoryId,
        },
    });
}
