export const categoryKeys = {
    all: ["categories"],

    public: () => [...categoryKeys.all, "public"],

    dashboard: () => [...categoryKeys.all, "dashboard"],

    dashboardLists: () => [
        ...categoryKeys.dashboard(),
        "list",
    ],

    dashboardList: (filters) => [
        ...categoryKeys.dashboardLists(),
        filters,
    ],

    dashboardDetails: () => [
        ...categoryKeys.dashboard(),
        "detail",
    ],

    dashboardDetail: (id) => [
        ...categoryKeys.dashboardDetails(),
        id,
    ],
};
