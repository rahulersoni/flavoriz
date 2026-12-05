
import { useQuery } from "@tanstack/react-query";

import {
    getDashboardCategoryById,
} from "../../api/categories.api.js";

import { categoryKeys } from "./categoryKeys.js";

export const useDashboardCategory = (id) => {
    const categoryId = Number(id);

    return useQuery({
        queryKey: categoryKeys.dashboardDetail(categoryId),

        queryFn: () => getDashboardCategoryById(categoryId),

        enabled: Number.isInteger(categoryId) && categoryId > 0,

        staleTime: 1000 * 60 * 5,
    });
};
