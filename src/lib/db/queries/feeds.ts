import { db } from "..";
import { feeds, users } from "../schema";
import { eq, sql } from "drizzle-orm";

export async function createFeed(name: string, url: string, user_id: string) {
    try {
        const [result] = await db
            .insert(feeds)
            .values({ name: name, url: url, user_id: user_id })
            .returning();
        return result;
    } catch (err) {
        console.log(err);
        throw new Error("Feed with the same name already exists");
    }
}

export async function updateFeed(feedID: string) {
    try {
        const [result] = await db
            .update(feeds)
            .set({ updatedAt: sql`NOW()`, lastFetchAt: sql`NOW()` })
            .where(eq(feeds.id, feedID));
        return result;
    } catch (err) {
        throw new Error("Feed with the same name already exists");
    }
}

export async function selectFeed() {
    try {
        const result = await db
            .select()
            .from(feeds)
            .innerJoin(users, eq(feeds.user_id, users.id));
        return result;
    } catch (err) {
        throw new Error("Feed table does not exist");
    }
}

export async function selectNextFeed() {
    try {
        const result = sql.raw(
            "SELECT * FROM feeds ORDER BY last_fetch_at ASC NULLS FIRST",
        );
        const [remain] : any = await db.execute(result);
        return remain;
    } catch (err) {
        throw new Error("Feed table does not exist");
    }
}

export async function selectFeedFromURL(url: string) {
    try {
        const [result] = await db
            .select({ id: feeds.id })
            .from(feeds)
            .where(eq(feeds.url, url));
        return result;
    } catch (err) {
        throw new Error("Feed table does not exist");
    }
}

export async function resetFeed() {
    const truncateQuery = sql.raw("TRUNCATE TABLE feeds CASCADE;");
    await db.execute(truncateQuery);
    console.log("Feeds table has been reseted");
}
