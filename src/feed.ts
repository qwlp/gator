import { Feed, User } from "./lib/db/schema";

export function printFeed(feed: Feed, user: User) {
    console.log(feed);
    console.log(user);
}
