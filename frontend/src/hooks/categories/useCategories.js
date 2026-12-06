import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createCategory, deleteCategory, getCategories, updateCategory } from "../../api/categories.api.js";
import { categoryKeys } from "./categoryKeys.js";

// Fetch categories
export const usePublicCategories = () => {
    return useQuery({
        queryKey: categoryKeys.public(),
        queryFn: getCategories,
        staleTime: 1000 * 60 * 30,
    });
};

// Create category
export const useCreateCategory = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: createCategory,

        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: categoryKeys.dashboardLists(),
                }),

                queryClient.invalidateQueries({
                    queryKey: categoryKeys.public(),
                }),
            ]);
        },
    });
};

// Delete category
export const useDeleteCategory = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: deleteCategory,

        onSuccess: async (_response, id) => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: categoryKeys.dashboardLists(),
                }),

                queryClient.invalidateQueries({
                    queryKey: categoryKeys.public(),
                }),

                queryClient.removeQueries({
                    queryKey: categoryKeys.dashboardDetail(Number(id)),
                    exact: true,
                }),
            ]);
        },
    });
};

// Update category
export const useUpdateCategory = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, categoryData }) =>
            updateCategory(id, categoryData),

        onSuccess: async (response, variables) => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: categoryKeys.dashboardLists(),
                }),

                queryClient.invalidateQueries({
                    queryKey: categoryKeys.dashboardDetail(
                        Number(variables.id)
                    ),
                }),

                queryClient.invalidateQueries({
                    queryKey: categoryKeys.public(),
                }),
            ]);
        },
    });
};