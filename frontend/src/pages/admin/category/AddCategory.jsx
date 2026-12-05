import { toast } from "sonner";
import AdminTemplate from "../AdminTemplate";
import { lazy, Suspense, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Send } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import RecipeCategorySelect from "../../../components/admin/recipe/RecipeCategorySelect";
import { useCreateCategory } from "../../../hooks/categories/useCreateCategory";

const RecipeEditor = lazy(() => import("../../../components/admin/recipe/RecipeEditor"));

export default function AddCategory() {

    const createCategoryMutation = useCreateCategory();
    const navigate = useNavigate();

    const { register, control, handleSubmit, formState: { errors } } = useForm({
        defaultValues: {
            name: "",
            parentId: null,
            description: "",
        },
    });


    const onSubmit = async (data) => {
        try {
            const response = await createCategoryMutation.mutateAsync(data);

            toast.success(
                response.message || "Category created successfully."
            );

            navigate(`/admin/categories`);
        } catch (error) {
            console.error("Error creating category:", error);
            toast.error(
                error.response?.data?.message ||
                "Unable to create category."
            );
        }
    };

    return (
        <AdminTemplate>
            <main className="mx-auto w-full max-w-[1680px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
                <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <Link to="/admin/categories" className="mb-2 inline-flex items-center gap-2 text-admin-xs font-admin-semibold text-admin-text-muted transition-colors hover:text-admin-text dark:text-gray-400 dark:hover:text-gray-100">
                            <ArrowLeft size={15} />
                            Back to Categories
                        </Link>

                        <h3 className="text-admin-2xl font-admin-bold tracking-tight text-admin-text sm:text-admin-3xl dark:text-gray-100">
                            Add New Category
                        </h3>

                        <p className="mt-1 text-admin-sm text-admin-text-muted dark:text-gray-400">
                            Create a new category and publish it to your website.
                        </p>
                    </div>
                </div>

                <form id="category-form" onSubmit={handleSubmit(onSubmit)} className="mx-auto max-w-300">
                    <section className="admin-card p-5 sm:p-6 lg:p-8">
                        <div className="mb-6">
                            <h4 className="text-admin-lg font-admin-bold text-admin-text dark:text-gray-100">
                                Category Information
                            </h4>

                            <p className="mt-1 text-admin-sm text-admin-text-muted dark:text-gray-400">
                                Add the basic information for your category.
                            </p>
                        </div>

                        <div className="mb-6">
                            <label htmlFor="name" className="mb-2 block text-admin-sm font-admin-semibold text-admin-text dark:text-gray-100">
                                Category Title
                            </label>

                            <input
                                id="name"
                                type="text"
                                placeholder="Enter category title"
                                {...register("name", {
                                    required: "Category name is required",
                                })}
                                className="admin-input h-12"
                            />

                            {errors.name && (
                                <p className="mt-2 text-admin-xs font-admin-medium text-red-500 dark:text-red-400">
                                    {errors.name.message}
                                </p>
                            )}
                        </div>

                        <Controller
                            name="parentId"
                            control={control}
                            render={({ field }) => (
                                <RecipeCategorySelect
                                    value={field.value}
                                    onChange={field.onChange}
                                    error={errors.parentId?.message}
                                    currentCategoryId={null}
                                />
                            )}
                        />

                        <Suspense
                            fallback={
                                <div className="mt-6 flex min-h-50 items-center justify-center text-admin-sm text-admin-text-muted dark:text-gray-400">
                                    Loading recipe editor...
                                </div>
                            }
                        >
                            <Controller
                                name="description"
                                control={control}
                                render={({ field }) => (
                                    <RecipeEditor value={field.value} onChange={field.onChange} />
                                )}
                            />
                        </Suspense>

                        <div className="flex gap-2 mt-6">
                            <button type="submit" onClick={handleSubmit(onSubmit)} className="admin-btn-primary" disabled={createCategoryMutation.isPending}>
                                <Send size={16} />
                                Create Category
                            </button>
                        </div>
                    </section>

                </form>
            </main>
        </AdminTemplate>
    );
}