import { insertFeedsFollow, selectFeedsFollow } from "./lib/db/queries/feedsUsers";
import { readConfig } from "./config";
import { getUserID } from "./lib/db/queries/users";
import { selectFeedFromURL } from "./lib/db/queries/feeds";

export async function createFeedFollow(url: string) {
    const config = readConfig();
    const currentUsername = config.currentUserName;
    const userID = await getUserID(currentUsername);
    const actualID = userID[0].id;
    const result = await selectFeedFromURL(url);
    const newFeedFollow = await insertFeedsFollow(actualID, result.id);
    return newFeedFollow;
}

export async function getFeedFollowsForUser() {
    const config = readConfig();
    const currentUsername = config.currentUserName;
    const userID = await getUserID(currentUsername);
    const actualID = userID[0].id;
    const result = await selectFeedsFollow(actualID);
    return result;
}
