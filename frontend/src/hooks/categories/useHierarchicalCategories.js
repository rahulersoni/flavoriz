import { useMemo } from "react";
import { useCategories } from "./useCategories";
import { buildCategoryTree, flattenCategoryTree } from "../../utils/categories/buildCategoryTree";

export function useHierarchicalCategories() {
    const { data: categories = [], isLoading, isError, error } = useCategories();

    const hierarchicalCategories = useMemo(() => buildCategoryTree(categories), [categories]);

    const flattenedCategories = useMemo(() => flattenCategoryTree(hierarchicalCategories), [hierarchicalCategories]);

    return {
        hierarchicalCategories,
        flattenedCategories,
        isLoading,
        isError,
        error,
    };
}