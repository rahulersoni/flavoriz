import { useMemo, useState } from "react";
import { Search, FolderTree } from "lucide-react";

import { useCategories } from "../../../hooks/categories/useCategories";

export default function RecipeCategoryCheckboxTree({
    value = [],
    onChange,
    error,
    disabledIds = [],
    currentCategoryId = null,
    parentId = null,
}) {
    const [search, setSearch] = useState("");

    const {
        data: categories = [],
        isLoading,
        isError,
    } = useCategories();

    // Normalize selected IDs.
    const selectedIds = useMemo(
        () => new Set(
            (Array.isArray(value) ? value : []).map(Number)
        ),
        [value]
    );

    // Build a hierarchical tree from flat category records.
    const categoryTree = useMemo(() => {
        const nodes = new Map();

        categories.forEach((category) => {
            nodes.set(Number(category.id), {
                ...category,
                id: Number(category.id),
                children: [],
            });
        });

        const roots = [];

        nodes.forEach((node) => {
            const parentId = Number(node.parentId);
            const parent = nodes.get(parentId);

            if (
                node.parentId !== null &&
                node.parentId !== undefined &&
                node.parentId !== "" &&
                parent &&
                parent.id !== node.id
            ) {
                parent.children.push(node);
            } else {
                roots.push(node);
            }
        });

        return roots;
    }, [categories]);

    // Find current category and all its descendants.
    // These categories cannot be selected as its parent.
    const hierarchyDisabledIds = useMemo(() => {
        const disabled = new Set(disabledIds.map(Number));

        if (currentCategoryId === null || currentCategoryId === undefined || currentCategoryId === "") {
            return disabled;
        }

        const targetId = Number(currentCategoryId);

        const findAndCollect = (nodes) => {
            for (const node of nodes) {
                if (node.id === targetId) {
                    const collectDescendants = (category) => {
                        disabled.add(category.id);

                        category.children.forEach(collectDescendants);
                    };

                    collectDescendants(node);

                    return true;
                }

                if (findAndCollect(node.children)) {
                    return true;
                }
            }

            return false;
        };

        findAndCollect(categoryTree);

        return disabled;
    }, [categoryTree, currentCategoryId, disabledIds]);

    // Filter categories while preserving hierarchy.
    const filteredTree = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) {
            return categoryTree;
        }

        const filterNodes = (nodes) => {
            return nodes.reduce((result, node) => {
                const matchingChildren = filterNodes(
                    node.children
                );

                const matches = node.name
                    .toLowerCase()
                    .includes(query);

                if (matches || matchingChildren.length > 0) {
                    result.push({
                        ...node,
                        children: matchingChildren,
                    });
                }

                return result;
            }, []);
        };

        return filterNodes(categoryTree);
    }, [categoryTree, search]);

    // Toggle category selection.
    const handleToggle = (categoryId) => {
        // Prevent selecting the current category
        // or any of its descendants.
        if (hierarchyDisabledIds.has(categoryId)) {
            return;
        }

        const nextSelected = new Set(selectedIds);

        if (nextSelected.has(categoryId)) {
            nextSelected.delete(categoryId);
        } else {
            nextSelected.add(categoryId);
        }

        onChange?.([...nextSelected]);
    };

    // Render category and its children recursively.
    const renderCategory = (category, depth = 0) => {
        // const isSelected = selectedIds.has(category.id);
        const isSelected = parentId === category.id;

        console.log("parentId, category.id");

        const isDisabled = hierarchyDisabledIds.has(category.id);

        return (
            <div key={category.id}>
                <label
                    className={`flex items-center gap-3 rounded-admin-md px-3 py-2.5 text-admin-sm transition ${isDisabled
                        ? "cursor-not-allowed opacity-50"
                        : "cursor-pointer hover:bg-admin-surface dark:hover:bg-gray-800"
                        }`}
                    style={{
                        paddingLeft: `${12 + depth * 24}px`,
                    }}
                >
                    <input
                        type="checkbox"
                        checked={isSelected}
                        disabled={isDisabled}
                        onChange={() => handleToggle(category.id)}
                        className="h-4 w-4 shrink-0 cursor-pointer accent-amber-500"
                    />

                    <span className="text-admin-text dark:text-gray-100">
                        {category.name}
                    </span>

                    {isDisabled && category.id === Number(currentCategoryId) && (
                        <span className="ml-auto text-admin-xs text-admin-text-muted dark:text-gray-500">
                            Current
                        </span>
                    )}
                </label>

                {category.children.length > 0 && (
                    <div>
                        {category.children.map((child) =>
                            renderCategory(child, depth + 1)
                        )}
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="mb-6">

            {/* Header */}
            <div className="mb-2 flex items-center justify-between gap-3">
                <label className="block text-admin-sm font-admin-semibold text-admin-text dark:text-gray-100">
                    Categories
                </label>

                <span className="text-admin-xs text-admin-text-muted dark:text-gray-400">
                    {selectedIds.size} selected
                </span>
            </div>

            {/* Category container */}
            <div
                className={`overflow-hidden rounded-admin-lg border bg-admin-card dark:bg-gray-900 ${error
                    ? "border-red-500 dark:border-red-400"
                    : "border-admin-border dark:border-gray-700"
                    }`}
            >

                {/* Search */}
                <div className="border-b border-admin-border p-3 dark:border-gray-700">
                    <div className="relative">
                        <Search
                            size={17}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-admin-text-soft dark:text-gray-500"
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            placeholder="Search categories..."
                            className="admin-input h-11 pl-10 pr-3 text-admin-sm dark:border-gray-700 dark:bg-gray-800"
                        />
                    </div>
                </div>

                {/* Category list */}
                <div className="max-h-80 overflow-y-auto p-2">

                    {isLoading ? (
                        <div className="px-3 py-8 text-center text-admin-sm text-admin-text-muted dark:text-gray-400">
                            Loading categories...
                        </div>
                    ) : isError ? (
                        <div className="px-3 py-8 text-center text-admin-sm text-red-500">
                            Failed to load categories.
                        </div>
                    ) : filteredTree.length > 0 ? (
                        filteredTree.map((category) =>
                            renderCategory(category)
                        )
                    ) : (
                        <div className="flex flex-col items-center justify-center px-3 py-8 text-center">
                            <FolderTree
                                size={24}
                                className="mb-2 text-admin-text-soft dark:text-gray-500"
                            />

                            <p className="text-admin-sm text-admin-text-muted dark:text-gray-400">
                                No categories found.
                            </p>
                        </div>
                    )}

                </div>
            </div>

            {/* Selected categories */}
            {selectedIds.size > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                    {categories
                        .filter((category) =>
                            selectedIds.has(Number(category.id))
                        )
                        .map((category) => {
                            const categoryId = Number(category.id);

                            const isDisabled =
                                hierarchyDisabledIds.has(categoryId);

                            return (
                                <span
                                    key={category.id}
                                    className="inline-flex items-center gap-2 rounded-full bg-admin-surface px-3 py-1.5 text-admin-xs font-admin-medium text-admin-text dark:bg-gray-800 dark:text-gray-200"
                                >
                                    {category.name}

                                    <button
                                        type="button"
                                        disabled={isDisabled}
                                        onClick={() =>
                                            handleToggle(categoryId)
                                        }
                                        className={`text-admin-text-muted hover:text-red-500 ${isDisabled
                                            ? "cursor-not-allowed opacity-40"
                                            : ""
                                            }`}
                                        aria-label={`Remove ${category.name}`}
                                    >
                                        ×
                                    </button>
                                </span>
                            );
                        })}
                </div>
            )}

            {/* Validation error */}
            {error && (
                <p className="mt-2 text-admin-xs font-admin-medium text-red-500 dark:text-red-400">
                    {error}
                </p>
            )}

        </div>
    );
}
