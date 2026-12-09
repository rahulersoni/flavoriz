import { uploadMedia, getMediaById, removeMedia } from "./media.service.js";
import { serializeMedia } from "./media.serializer.js";

export const uploadMediaController = async (req, res, next) => {
    try {
        const altText = req.body.altText || null;

        const media = await uploadMedia(
            req.file,
            req.user?.id,
            altText
        );

        return res.status(201).json({
            success: true,
            message: "Image uploaded successfully.",
            data: serializeMedia(media),
        });
    } catch (error) {
        next(error);
    }
};

export const getMediaController = async (req, res, next) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid media ID.",
            });
        }

        const media = await getMediaById(id);

        if (!media) {
            return res.status(404).json({
                success: false,
                message: "Media asset not found.",
            });
        }

        return res.status(200).json({
            success: true,
            data: media,
        });
    } catch (error) {
        next(error);
    }
};


export const deleteMediaController = async (req, res, next) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid media ID.",
            });
        }

        const media = await removeMedia(id);

        return res.status(200).json({
            success: true,
            message: "Image deleted successfully.",
            data: serializeMedia(media)
        });

    } catch (error) {
        if (error.code === "MEDIA_NOT_FOUND") {
            return res.status(404).json({
                success: false,
                message: error.message,
            });
        }

        if (error.code === "MEDIA_IN_USE") {
            return res.status(409).json({
                success: false,
                message: error.message,
                usage: error.usage,
            });
        }

        next(error);
    }
};
