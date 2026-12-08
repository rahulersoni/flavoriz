import { multerUpload } from "../config/multer.config.js";

export const uploadCategoryThumbnail = (req, res, next) => {
    req.uploadFolder = "categories";

    multerUpload.single("image")(req, res, (error) => {
        if (error) {
            return next(error);
        }

        next();
    });
};
