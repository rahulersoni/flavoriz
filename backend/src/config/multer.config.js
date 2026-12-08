import multer from "multer";
import path from "path";
import fs from "fs";

import { UPLOAD_CONFIG } from "./upload.config.js";
import { generateFilename } from "../utils/generate-filename.js";

const UPLOAD_ROOT = path.resolve(
    process.cwd(),
    UPLOAD_CONFIG.rootDirectory
);

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const folder = req.uploadFolder || "temp";

        const destination = path.resolve(UPLOAD_ROOT, folder);

        try {
            fs.mkdirSync(destination, { recursive: true });
            cb(null, destination);
        } catch (error) {
            cb(error);
        }
    },

    filename: (req, file, cb) => {
        try {
            const directory = path.resolve(UPLOAD_ROOT, req.uploadFolder || "temp");

            const filename = generateFilename(
                directory,
                file.originalname,
                UPLOAD_CONFIG.filenameStrategy
            );

            cb(null, filename);
        } catch (error) {
            cb(error);
        }
    },
});

const fileFilter = (req, file, cb) => {
    if (!UPLOAD_CONFIG.allowedMimeTypes.includes(file.mimetype)) {
        return cb(new Error("Unsupported image format."));
    }

    cb(null, true);
};

export const multerUpload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: UPLOAD_CONFIG.maxFileSize,
        files: UPLOAD_CONFIG.maxFiles,
    },
});
