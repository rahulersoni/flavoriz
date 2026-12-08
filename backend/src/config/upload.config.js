export const UPLOAD_CONFIG = {
    // Available: "wordpress" | "uuid"
    filenameStrategy: "wordpress",

    maxFileSize: 5 * 1024 * 1024, // 5 MB

    maxFiles: 1,

    allowedMimeTypes: [
        "image/jpeg",
        "image/png",
        "image/webp",
    ],

    rootDirectory: "uploads/images",
};
