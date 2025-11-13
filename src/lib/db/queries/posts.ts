import { db } from "..";
import { posts, users, feeds } from "../schema";
import { eq, sql } from "drizzle-orm";

export async function createPost(
    title: string,
    url: string,
    description: string,
    feedId: string,
) {
    try {
        const [result] = await db
            .insert(posts)
            .values({
                title: title,
                url: url,
                description: description,
                feed_id: feedId,
            })
            .returning();
        return result;
    } catch (err) {
        console.log(err);
        throw new Error("Post already exists");
    }
}

export async function getPostsForUser(userID: string, limit: number) {
    try {
        const result = await db
            .select({ title: posts.title, description: posts.description, url: posts.url })
            .from(posts)
            .innerJoin(feeds, eq(posts.feed_id, feeds.id))
            .innerJoin(users, eq(feeds.user_id, users.id))
            .where(eq(users.id, userID))
            .limit(limit);
        return result;
    } catch (err) {
        throw new Error("Feed table does not exist");
    }
}
