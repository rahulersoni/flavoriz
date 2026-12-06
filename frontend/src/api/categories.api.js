import api from "./axios.js";

const BASE_URL = "/dashboard/categories";
const PUBLIC_URL = "/categories";

/**
 * Get dashboard categories.
 */
export const getDashboardCategories = async (params = {}) => {
    const response = await api.get(BASE_URL, { params });

    return {
        categories: response.data.data,
        pagination: response.data.pagination,
    };
};

/*
* Delete a category.
*/

export const deleteCategory = async (id) => {
    const response = await api.delete(`${BASE_URL}/${id}`);
    return response.data;
};

/**
 * Create a category.
 */
export const createCategory = async (categoryData) => {
    const response = await api.post(BASE_URL, categoryData);

    return response.data;
};


/**
 * Get a dashboard category by ID.
 */
export const getDashboardCategoryById = async (id) => {
    const response = await api.get(`${BASE_URL}/${id}`);

    return response.data.data;
};

/**
 * Update a category.
 */
export const updateCategory = async (id, categoryData) => {
    const response = await api.patch(
        `${BASE_URL}/${id}`,
        categoryData
    );

    return response.data;
};


/**
 * Get public categories.
 */
export const getCategories = async () => {

    const response = await api.get(PUBLIC_URL);
    return response.data.data;

};
