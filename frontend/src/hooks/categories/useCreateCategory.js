import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createCategory } from "../../api/categories.api.js";
import { categoryKeys } from "./categoryKeys.js";

export const useCreateCategory = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: createCategory,

        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: categoryKeys.dashboard(),
                }),

                queryClient.invalidateQueries({
                    queryKey: categoryKeys.public(),
                }),
            ]);
        },
    });
};
