import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

import { createMediaAsset, getMediaAssetById, getMediaAssetWithUsage, deleteMediaAsset } from "./media.repository.js";

const UPLOAD_ROOT = path.resolve(process.cwd(), "uploads");

export const uploadMedia = async (file, uploadedById, altText = null) => {
    if (!file) {
        throw new Error("Please select an image to upload.");
    }

    const storageKey = path
        .relative(
            path.resolve(process.cwd(), "uploads"),
            file.path
        )
        .split(path.sep)
        .join("/");

    const url = `/uploads/${storageKey}`;

    return createMediaAsset({
        uploadedById: uploadedById ?? null,
        storageKey,
        url,
        originalName: file.originalname,
        mimeType: file.mimetype,
        fileSize: BigInt(file.size),
        altText,
    });
};

export const getMediaById = async (id) => {
    return getMediaAssetById(id);
};

export const removeMedia = async (id) => {
    const media = await getMediaAssetWithUsage(id);

    if (!media) {
        const error = new Error("Media asset not found.");
        error.code = "MEDIA_NOT_FOUND";
        throw error;
    }

    const usage = media._count;

    if (
        usage.categories > 0 ||
        usage.featuredFor > 0 ||
        usage.instructions > 0
    ) {
        const error = new Error(
            "This image is currently being used and cannot be deleted."
        );

        error.code = "MEDIA_IN_USE";
        error.usage = usage;

        throw error;
    }

    // Resolve the physical file path safely.
    const filePath = path.resolve(UPLOAD_ROOT, media.storageKey);

    if (!filePath.startsWith(UPLOAD_ROOT + path.sep)) {
        throw new Error("Invalid media storage path.");
    }

    // Temporarily move the file before deleting the database record.
    const quarantinePath = `${filePath}.deleting-${crypto.randomUUID()}`;

    let fileMoved = false;

    try {
        await fs.rename(filePath, quarantinePath);
        fileMoved = true;
    } catch (error) {
        // A missing physical file should not prevent
        // cleanup of its database record.
        if (error.code !== "ENOENT") {
            throw error;
        }
    }

    try {
        const deletedMedia = await deleteMediaAsset(id);

        // Database deletion succeeded. Remove quarantined file.
        if (fileMoved) {
            try {
                await fs.unlink(quarantinePath);
            } catch (error) {
                // The database record is already deleted.
                // Log failed physical cleanup for later maintenance.
                console.error(
                    "Media file cleanup failed:",
                    quarantinePath,
                    error
                );
            }
        }

        return deletedMedia;

    } catch (error) {
        // Restore the file if database deletion fails.
        if (fileMoved) {
            try {
                await fs.rename(quarantinePath, filePath);
            } catch (restoreError) {
                console.error(
                    "Media file restoration failed:",
                    restoreError
                );
            }
        }

        throw error;
    }
};

// export const removeMedia = async (id) => {
//     const media = await getMediaAssetById(id);

//     if (!media) {
//         throw new Error("Media asset not found.");
//     }

//     return deleteMediaAsset(id);
// };
