import { useQuery } from "@tanstack/react-query";

import { getCategories } from "../../api/categories.api.js";
import { categoryKeys } from "./categoryKeys.js";

export const useCategories = () => {
    return useQuery({
        queryKey: categoryKeys.public(),
        queryFn: getCategories,
        staleTime: 1000 * 60 * 30,
    });
};

export const itemsPerPage = 6;