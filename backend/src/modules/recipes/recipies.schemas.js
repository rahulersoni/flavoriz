import { z } from "zod";

/**
 * Reusable validation helpers.
 */

// Positive integer ID (accepts numeric strings).
const positiveId = z.coerce.number().int().positive();

// Optional nullable integer.
// Empty strings are converted to null.
const nullableInteger = (schema) =>
    z.preprocess(
        (value) => value === "" ? null : value,
        schema.nullable().optional()
    );

// Optional nullable string.
const nullableString = z.string().trim().nullable().optional();


/**
 * Recipe ingredient schema.
 */
const ingredientSchema = z.object({
    name: z.string().trim().min(1, "Ingredient name is required."),

    quantity: z.preprocess(
        (value) => value === "" ? null : value,
        z.coerce.number().positive().nullable().optional()
    ),

    unit: nullableString,

    notes: nullableString,
}).strict();


/**
 * Recipe instruction schema.
 */
const instructionSchema = z.object({
    title: nullableString,

    content: z.string().trim().min(
        1,
        "Instruction content is required."
    ),

    imageId: nullableInteger(positiveId),
}).strict();


/**
 * Reusable recipe fields.
 */
const recipeFields = {

    title: z.string().trim().min(
        1,
        "Recipe title is required."
    ).max(255),

    description: nullableString,

    content: z.string().trim().optional(),

    categoryIds: z.array(positiveId).default([]),

    tags: z.array(
        z.string().trim().min(1, "Tag cannot be empty.")
    ).default([]),

    servings: nullableInteger(
        z.coerce.number().int().positive(
            "Servings must be greater than zero."
        )
    ),

    prepTime: nullableInteger(
        z.coerce.number().int().nonnegative(
            "Preparation time cannot be negative."
        )
    ),

    cookTime: nullableInteger(
        z.coerce.number().int().nonnegative(
            "Cooking time cannot be negative."
        )
    ),

    difficulty: z.enum([
        "Easy",
        "Medium",
        "Hard",
    ]).nullable().optional(),

    featuredImageId: nullableInteger(positiveId),

    recipePdfUrl: z.string().url(
        "Invalid recipe PDF URL."
    ).nullable().optional(),

    ingredients: z.array(ingredientSchema).default([]),

    instructions: z.array(instructionSchema).default([]),
};


/**
 * Create recipe schema.
 */
export const createRecipeSchema = z.object({
    body: z.object(recipeFields).strict(),
});


/**
 * Update recipe schema.
 */
export const updateRecipeSchema = z.object({
    body: z.object(recipeFields)
        .partial()
        .strict()
        .refine(
            (data) => Object.keys(data).length > 0,
            {
                message: "At least one field is required for update.",
            }
        ),
});


/**
 * Recipe ID parameter schema.
 */
export const recipeIdParamsSchema = z.object({
    params: z.object({
        id: z.coerce.number().int().positive(),
    }),
});


/**
 * Recipe slug parameter schema.
 */
export const recipeSlugParamsSchema = z.object({
    params: z.object({
        slug: z.string().trim().min(1, "Recipe slug is required."),
    }),
});


/**
 * Complete update request schema.
 * Validates both route parameters and request body.
 */
export const updateRecipeRequestSchema = z.object({
    params: z.object({
        id: z.coerce.number().int().positive(),
    }),

    body: z.object(recipeFields)
        .partial()
        .strict()
        .refine(
            (data) => Object.keys(data).length > 0,
            {
                message: "At least one field is required for update.",
            }
        ),
}).strict();