import {
    useMutation,
    useQueryClient,
} from "@tanstack/react-query";

import {
    updateCategory,
} from "../../api/categories.api.js";

import { categoryKeys } from "./categoryKeys.js";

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

            return response;
        },
    });
};
