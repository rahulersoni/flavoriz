
export function buildCategoryTree(categories = []) {
    const categoryMap = new Map();

    // Create category map.
    categories.forEach((category) => {
        categoryMap.set(String(category.id), {
            ...category,
            depth: 0,
            children: [],
        });
    });

    const tree = [];

    // Establish parent-child relationships.
    categoryMap.forEach((category) => {
        const parentId = category.parentId;

        if (
            parentId !== null &&
            parentId !== undefined &&
            parentId !== "" &&
            categoryMap.has(String(parentId))
        ) {
            categoryMap
                .get(String(parentId))
                .children.push(category);
        } else {
            tree.push(category);
        }
    });

    // Calculate depth recursively.
    const assignDepth = (categories, depth = 0) => {
        categories.forEach((category) => {
            category.depth = depth;

            if (category.children.length > 0) {
                assignDepth(category.children, depth + 1);
            }
        });
    };

    assignDepth(tree);

    return tree;
}



export function flattenCategoryTree(categories = [], depth = 0) {
    return categories.flatMap((category) => {
        const { children = [], ...categoryData } = category;

        return [
            {
                ...categoryData,
                depth,
            },
            ...flattenCategoryTree(children, depth + 1),
        ];
    });
}
