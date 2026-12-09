import { z } from "zod";

const categoryBodySchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, "Category name must contain at least 2 characters.")
        .max(191, "Category name cannot exceed 191 characters."),

    slug: z
        .string()
        .trim()
        .max(191, "Slug cannot exceed 191 characters.")
        .optional(),

    description: z
        .string()
        .trim()
        .max(10000, "Description is too long.")
        .nullable()
        .optional(),

    thumbnailId: z
        .number()
        .int()
        .positive()
        .nullable()
        .optional(),

    parentId: z
        .number()
        .int()
        .positive("Parent category ID must be a positive integer.")
        .nullable()
        .optional(),
});

export const createCategorySchema = z.object({
    body: categoryBodySchema,
});

export const updateCategorySchema = z.object({
    params: z.object({
        id: z.coerce.number().int().positive(),
    }),
    body: categoryBodySchema.partial(),
});

export const categoryIdParamsSchema = z.object({
    params: z.object({
        id: z.coerce.number().int().positive(),
    }),
});

export const categorySlugParamsSchema = z.object({
    params: z.object({
        slug: z.string().trim().min(1, "Category slug is required."),
    }),
});

export const dashboardCategoriesQuerySchema = z.object({
    query: z.object({
        page: z.coerce.number().int().positive().default(1),
        limit: z.coerce.number().int().min(1).max(100).default(10),

        search: z.string().trim().optional(),

        parentId: z.preprocess(
            (value) => {
                if (value === undefined || value === "") return undefined;
                if (value === "null") return null;
                return value;
            },
            z.union([
                z.literal(null),
                z.coerce.number().int().positive(),
            ]).optional()
        ),

        sortBy: z
            .enum(["name", "createdAt", "updatedAt"])
            .default("name"),

        sortOrder: z
            .enum(["asc", "desc"])
            .default("asc"),
    }),
});

export const publicCategoriesQuerySchema = z.object({
    query: z.object({
        page: z.coerce.number().int().positive().default(1),
        limit: z.coerce.number().int().min(1).max(100).default(12),
    }),
});

export const publicCategoryRequestSchema = z.object({
    params: z.object({
        slug: z.string().trim().min(1, "Category slug is required."),
    }),
    query: z.object({
        page: z.coerce.number().int().positive().default(1),
        limit: z.coerce.number().int().min(1).max(100).default(12),
    }),
});