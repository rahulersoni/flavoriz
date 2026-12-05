import { toast } from "sonner";
import { lazy, Suspense, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import { Controller, useForm } from "react-hook-form";

import AdminTemplate from "../AdminTemplate";

import RecipeCategorySelect from "../../../components/admin/recipe/RecipeCategorySelect";
import { useDashboardCategory } from "../../../hooks/categories/useDashboardCategory";
import { useUpdateCategory } from "../../../hooks/categories/useUpdateCategory";

const RecipeEditor = lazy(() => import("../../../components/admin/recipe/RecipeEditor"));

export default function EditCategory() {

    const { id } = useParams();
    const navigate = useNavigate();
    const { data: category, isLoading, isError } = useDashboardCategory(id);

    const updateCategoryMutation = useUpdateCategory();

    const {
        register,
        control,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm({
        defaultValues: {
            name: "",
            parentId: null,
            description: "",
        },
    });

    // Populate form after category is fetched.
    useEffect(() => {
        if (category) {
            reset({
                name: category.name ?? "",
                parentId: category.parentId ?? null,
                description: category.description ?? "",
            });
        }
    }, [category, reset]);

    const onSubmit = async (data) => {
        try {
            const response = await updateCategoryMutation.mutateAsync({
                id: Number(id),
                categoryData: {
                    name: data.name.trim(),
                    parentId: data.parentId
                        ? Number(data.parentId)
                        : null,
                    description: data.description || null,
                },
            });

            toast.success(response.message || "Category updated successfully.");
            navigate("/admin/categories");

        } catch (error) {
            console.error("Error updating category:", error);
            toast.error(error.response?.data?.message || "Unable to update category.");
        }
    };

    // Loading state.
    if (isLoading) {
        return (
            <AdminTemplate>
                <div className="flex min-h-[400px] items-center justify-center">
                    <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-300 border-t-orange-500" />
                </div>
            </AdminTemplate>
        );
    }

    // Error or category not found.
    if (isError || !category) {
        return (
            <AdminTemplate>
                <main className="mx-auto max-w-[1200px] px-4 py-8">
                    <Link
                        to="/admin/categories"
                        className="mb-4 inline-flex items-center gap-2 text-admin-sm font-admin-semibold text-admin-text-muted hover:text-admin-text dark:text-gray-400 dark:hover:text-gray-100"
                    >
                        <ArrowLeft size={15} />
                        Back to Categories
                    </Link>

                    <div className="admin-card p-8 text-center">
                        <h3 className="text-admin-lg font-admin-bold text-admin-text dark:text-gray-100">
                            Category not found
                        </h3>

                        <p className="mt-2 text-admin-sm text-admin-text-muted dark:text-gray-400">
                            The requested category could not be found.
                        </p>
                    </div>
                </main>
            </AdminTemplate>
        );
    }

    return (
        <AdminTemplate>
            <main className="mx-auto w-full max-w-[1680px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">

                <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <Link
                            to="/admin/categories"
                            className="mb-2 inline-flex items-center gap-2 text-admin-xs font-admin-semibold text-admin-text-muted transition-colors hover:text-admin-text dark:text-gray-400 dark:hover:text-gray-100"
                        >
                            <ArrowLeft size={15} />
                            Back to Categories
                        </Link>

                        <h3 className="text-admin-2xl font-admin-bold tracking-tight text-admin-text sm:text-admin-3xl dark:text-gray-100">
                            Edit Category
                        </h3>

                        <p className="mt-1 text-admin-sm text-admin-text-muted dark:text-gray-400">
                            Update the information for this category.
                        </p>
                    </div>
                </div>

                <form
                    id="category-form"
                    onSubmit={handleSubmit(onSubmit)}
                    className="mx-auto max-w-300"
                >
                    <section className="admin-card p-5 sm:p-6 lg:p-8">

                        <div className="mb-6">
                            <h4 className="text-admin-lg font-admin-bold text-admin-text dark:text-gray-100">
                                Category Information
                            </h4>

                            <p className="mt-1 text-admin-sm text-admin-text-muted dark:text-gray-400">
                                Update the basic information for your category.
                            </p>
                        </div>

                        {/* Category name */}
                        <div className="mb-6">
                            <label
                                htmlFor="name"
                                className="mb-2 block text-admin-sm font-admin-semibold text-admin-text dark:text-gray-100"
                            >
                                Category Title
                            </label>

                            <input
                                id="name"
                                type="text"
                                placeholder="Enter category title"
                                {...register("name", {
                                    required: "Category name is required",
                                    maxLength: {
                                        value: 255,
                                        message: "Category name is too long.",
                                    },
                                })}
                                className="admin-input h-12"
                            />

                            {errors.name && (
                                <p className="mt-2 text-admin-xs font-admin-medium text-red-500 dark:text-red-400">
                                    {errors.name.message}
                                </p>
                            )}
                        </div>

                        {/* Parent category */}
                        {/* <Controller
                            name="categoryIds"
                            control={control}
                            rules={{
                                validate: (value) =>
                                    value.length > 0 || "Please select at least one category",
                            }}
                            render={({ field }) => (
                                <RecipeCategoryCheckboxTree
                                    value={field.value}
                                    onChange={field.onChange}
                                    error={errors.categoryIds?.message}
                                    currentCategoryId={Number(id)} // Prevent selecting itself as parent
                                    parentId={category.parentId} // Pre-select the current parent category
                                />
                            )}
                        /> */}

                        <Controller
                            name="parentId"
                            control={control}
                            render={({ field }) => (
                                <RecipeCategorySelect
                                    value={field.value}
                                    onChange={field.onChange}
                                    error={errors.parentId?.message}
                                    currentCategoryId={Number(id)}
                                />
                            )}
                        />

                        {/* Description */}
                        <Suspense
                            fallback={
                                <div className="mt-6 flex min-h-50 items-center justify-center text-admin-sm text-admin-text-muted dark:text-gray-400">
                                    Loading editor...
                                </div>
                            }
                        >
                            <Controller
                                name="description"
                                control={control}
                                render={({ field }) => (
                                    <RecipeEditor
                                        value={field.value}
                                        onChange={field.onChange}
                                    />
                                )}
                            />
                        </Suspense>

                        {/* Submit */}
                        <div className="mt-6 flex gap-2">
                            <button
                                type="submit"
                                className="admin-btn-primary"
                                disabled={updateCategoryMutation.isPending}
                            >
                                <Save size={16} />

                                {updateCategoryMutation.isPending
                                    ? "Updating..."
                                    : "Update Category"}
                            </button>
                        </div>

                    </section>
                </form>
            </main>
        </AdminTemplate>
    );
}
