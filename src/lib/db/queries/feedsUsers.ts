import { db } from "..";
import { eq, and } from "drizzle-orm";
import { feeds, feedsFollow, users } from "../schema";

export async function insertFeedsFollow(user_id: string, feed_id: string) {
    try {
        const [result] = await db
            .insert(feedsFollow)
            .values({ user_id: user_id, feed_id: feed_id })
            .returning();
        const [fullResult] = await db
            .select({
                feedsFollowID: feedsFollow.id,
                createdAt: feedsFollow.createdAt,
                updatedAt: feedsFollow.updatedAt,
                feedsName: feeds.name,
                usersName: users.name,
            })
            .from(feedsFollow)
            .innerJoin(feeds, eq(feedsFollow.feed_id, feeds.id))
            .innerJoin(users, eq(feedsFollow.user_id, users.id));
        return fullResult;
    } catch (err) {
        throw new Error("Feed with the same name already exists");
    }
}

export async function selectFeedsFollow(user_id: string) {
    try {
        const fullResult = await db
            .select({
                feedsName: feeds.name,
            })
            .from(feedsFollow)
            .innerJoin(feeds, eq(feedsFollow.feed_id, feeds.id))
            .innerJoin(users, eq(feedsFollow.user_id, users.id))
            .where(eq(users.id, user_id));
        return fullResult;
    } catch (err) {
        throw new Error("Feed with the same name already exists");
    }
}
export async function deleteFeedsFollow(user_id: string, feed_id: string) {
    try {
        await db
            .delete(feedsFollow)
            .where(
                and(
                    eq(feedsFollow.user_id, user_id),
                    eq(feedsFollow.feed_id, feed_id),
                ),
            );
    } catch (err) {
        throw new Error("Feed with the same name already exists");
    }
}
