export const serializeMedia = (media) => {
    if (!media) return null;

    return {
        ...media,
        fileSize: media.fileSize.toString(),
    };
};