import fs from "fs";
import path from "path";
import crypto from "crypto";

function getAvailableFilename(directory, originalName) {
    const extension = path.extname(originalName);
    const basename = path.basename(originalName, extension);

    let filename = `${basename}${extension}`;
    let counter = 2;

    while (fs.existsSync(path.join(directory, filename))) {
        filename = `${basename}-${counter}${extension}`;
        counter++;
    }

    return filename;
}

export function generateFilename(directory, originalName, strategy = "uuid") {
    if (strategy === "wordpress") {
        return getAvailableFilename(directory, originalName);
    }

    if (strategy === "uuid") {
        const extension = path.extname(originalName).toLowerCase();

        return `${crypto.randomUUID()}${extension}`;
    }

    throw new Error(`Unsupported filename strategy: ${strategy}`);
}
