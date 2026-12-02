
import { z } from "zod";

// Reusable recipe fields
const recipeFields = {
    title: z.string().trim().min(1, "Recipe title is required."),

    category: z.string().trim().min(1, "Category is required."),

    tags: z.array(
        z.string().trim().min(1, "Tag cannot be empty.")
    ).default([]),

    servings: z.preprocess(
        (value) => value === "" ? undefined : value,
        z.coerce.number().int().positive("Servings must be greater than zero.")
    ),

    prepTime: z.preprocess(
        (value) => value === "" ? undefined : value,
        z.coerce.number().int().nonnegative("Preparation time cannot be negative.")
    ),

    cookTime: z.preprocess(
        (value) => value === "" ? undefined : value,
        z.coerce.number().int().nonnegative("Cooking time cannot be negative.")
    ),

    difficulty: z.enum(["Easy", "Medium", "Hard"]),

    ingredients: z.array(
        z.string().trim().min(1, "Ingredient cannot be empty.")
    ).min(1, "At least one ingredient is required."),

    instructions: z.array(
        z.string().trim().min(1, "Instruction cannot be empty.")
    ).min(1, "At least one instruction is required."),

    content: z.string().trim().min(1, "Recipe content is required."),

};

// Create recipe
export const createRecipeSchema = z.object({
    body: z.object(recipeFields).strict(),
});

// Update recipe
export const updateRecipeSchema = z.object({
    body: z.object(recipeFields).partial().strict()
        .refine(
            (data) => Object.keys(data).length > 0,
            { message: "At least one field is required for update." }
        ),
});
