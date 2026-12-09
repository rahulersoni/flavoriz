import { prisma } from "../../lib/prisma.js";

export const createMediaAsset = async (data) => {
    return prisma.mediaAsset.create({
        data,
    });
};

export const getMediaAssetById = async (id) => {
    return prisma.mediaAsset.findUnique({
        where: { id },
    });
};

export const deleteMediaAsset = async (id) => {
    return prisma.mediaAsset.delete({
        where: { id },
    });
};


export const getMediaAssetWithUsage = async (id) => {
    return prisma.mediaAsset.findUnique({
        where: { id },
        include: {
            _count: {
                select: {
                    categories: true,
                    featuredFor: true,
                    instructions: true,
                },
            },
        },
    });
};
