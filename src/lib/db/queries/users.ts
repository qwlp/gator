import { db } from "..";
import { users } from "../schema";
import { sql, eq } from "drizzle-orm";

export async function createUser(name: string) {
    try {
        const [result] = await db
            .insert(users)
            .values({ name: name })
            .returning();
        return result;
    } catch (err) {
        throw new Error("User already exists");
    }
}

export async function searchUser() {
    const result = await db
        .select({
            name: users.name,
        })
        .from(users);
    return result;
}
export async function getUserID(username: string) {
    const result = await db
        .select({
            id: users.id,
        })
        .from(users).where(eq(users.name, username));
    return result;
}

export async function resetUser() {
    const truncateQuery = sql.raw("TRUNCATE TABLE users CASCADE;");
    await db.execute(truncateQuery);
    console.log("Users table has been reseted");
}
