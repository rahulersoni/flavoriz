import { prisma } from "../../prisma.js";

/*
*
*/

export async function findPublicTags() {
    return prisma.tag.findMany({
        select: {
            id: true,
            name: true,
            slug: true,
            description: true,
            _count: {
                select: {
                    posts: true,
                },
            },
        },
        orderBy: {
            name: "asc",
        },
    });
}

export async function findPublicTagBySlug(
    slug,
    { page = 1, limit = 12 } = {},
    db = prisma
) {

    const skip = (page - 1) * limit;

    const tag = await db.tag.findUnique({
        where: { slug },
        select: {
            id: true,
            name: true,
            slug: true,
            description: true,
            _count: {
                select: {
                    posts: true,
                },
            },
        },
    });

    if (!tag) {
        return null;
    }

    return tag;
}

export async function findAllTags(db = prisma) {
    return db.tag.findMany({
        include: {
            _count: {
                select: {
                    posts: true,
                },
            },
        },
    });
}