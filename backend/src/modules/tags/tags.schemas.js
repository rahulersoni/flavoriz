import { z } from "zod";

const tagBodySchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, "Tag name must contain at least 2 characters.")
        .max(191, "Tag name cannot exceed 191 characters."),
    slug: z
        .string()
        .trim()
        .min(2, "Tag slug must contain at least 2 characters.")
        .max(191, "Tag slug cannot exceed 191 characters.")
        .optional(),
    description: z
        .string()
        .trim()
        .max(255, "Tag description cannot exceed 255 characters.")
        .nullable()
        .optional(),
});

export const createTagSchema = z.object({
    body: tagBodySchema,
});

export const updateTagSchema = z.object({
    params: z.object({
        id: z.coerce.number().int().positive(),
    }),
    body: tagBodySchema.partial(),
});

export const tagIdParamsSchema = z.object({
    params: z.object({
        id: z.coerce.number().int().positive(),
    }),
});

export const tagSlugParamsSchema = z.object({
    params: z.object({
        slug: z.string().trim().min(1, "Tag slug is required."),
    }),
});

export const dashboardTagsQuerySchema = z.object({
    query: z.object({
        page: z.coerce.number().int().positive().default(1),
        limit: z.coerce.number().int().min(1).max(100).default(10),
        search: z.string().trim().optional(),
        sortBy: z
            .enum(["name", "createdAt", "updatedAt"])
            .default("name"),

        sortOrder: z
            .enum(["asc", "desc"])
            .default("asc"),
    }),
});

export const publicTagsQuerySchema = z.object({
    query: z.object({
        page: z.coerce.number().int().positive().default(1),
        limit: z.coerce.number().int().min(1).max(100).default(10),
        search: z.string().trim().optional(),
    }),
});

export const publicTagRequestSchema = z.object({
    params: z.object({
        slug: z.string().trim().min(1, "Tag slug is required."),
    }),
    query: z.object({
        page: z.coerce.number().int().positive().default(1),
        limit: z.coerce.number().int().min(1).max(100).default(12),
    }),
});