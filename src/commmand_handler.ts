import { readConfig, setUser } from "./config.js";
import {
    parseDuration,
    scrapeFeed,
} from "./fetch.js";
import { createFeedFollow, getFeedFollowsForUser } from "./follow.js";
import {
    createFeed,
    selectFeed,
    selectFeedFromURL,
} from "./lib/db/queries/feeds.js";
import { deleteFeedsFollow } from "./lib/db/queries/feedsUsers.js";
import { getPostsForUser } from "./lib/db/queries/posts.js";
import {
    createUser,
    getUserID,
    resetUser,
    searchUser,
} from "./lib/db/queries/users.js";

export type CommandHandler = (
    cmdName: string,
    ...args: string[]
) => Promise<void>;
export type CommandsRegistry = Record<string, CommandHandler>;

export async function handlerLogin(cmdName: string, ...args: string[]) {
    if (cmdName === "login") {
        if (args.length === 0) {
            throw new Error("No args were given.");
        }
        const userName = args[0];
        const usersArray = await searchUser();
        const users = usersArray.map((item) => item.name);
        if (!users.includes(userName)) {
            throw new Error("User does not exist.");
        }
        setUser(userName);
        console.log(`${userName} has been set.`);
    } else {
        throw new Error(`Unknown command: ${cmdName}.`);
    }
}

export async function handlerUsers(cmdName: string, ...args: string[]) {
    if (cmdName === "users") {
        if (args.length > 0) {
            throw new Error("Users does not take in any arguments.");
        }
        const config = readConfig();
        const currentUsername = config.currentUserName;
        const usersArray = await searchUser();
        const users = usersArray.map((item) => item.name);
        for (const user of users) {
            if (user === currentUsername) {
                console.log(`* ${user} (current)`);
            } else {
                console.log(`* ${user}`);
            }
        }
    } else {
        throw new Error(`Unknown command: ${cmdName}.`);
    }
}

export async function handlerRegister(cmdName: string, ...args: string[]) {
    if (cmdName === "register") {
        if (args.length === 0) {
            throw new Error("No args were given.");
        }
        const userName = args[0];
        await createUser(userName);
        setUser(userName);
        console.log(`${userName} has been created and set.`);
    } else {
        throw new Error(`Unknown command: ${cmdName}.`);
    }
}

export async function handlerReset(cmdName: string, ...args: string[]) {
    if (cmdName === "reset") {
        if (args.length > 0) {
            throw new Error("Reset does not take in any arguments.");
        }
        await resetUser();
    } else {
        throw new Error(`Unknown command: ${cmdName}.`);
    }
}
export async function handlerFetch(cmdName: string, ...args: string[]) {
    if (cmdName === "agg") {
        if (args.length !== 1) {
            throw new Error("Agg takes exactly one arg.");
        }
        const timeBetweenReq = args[0];
        console.log(`Collecting feeds every ${timeBetweenReq}`)
        const timeInMs = parseDuration(timeBetweenReq);
        scrapeFeed().catch((err) => {
            console.log(err);
        });

        const interval = setInterval(() => {
            scrapeFeed().catch((err) => {
                console.log(err);
            });
        }, timeInMs);
        await new Promise<void>((resolve) => {
            process.on("SIGINT", () => {
                console.log("Shutting down feed aggregator...");
                clearInterval(interval);
                resolve();
            });
        });
    } else {
        throw new Error(`Unknown command: ${cmdName}.`);
    }
}

export async function handlerInsertFeed(cmdName: string, ...args: string[]) {
    if (cmdName === "addfeed") {
        if (args.length === 1) {
            throw new Error("addfeed takes in two args: name and url");
        }
        const name = args[0];
        const url = args[1];
        const config = readConfig();
        const currentUsername = config.currentUserName;
        const userID = await getUserID(currentUsername);
        const actualID = userID[0].id;
        await createFeed(name, url, actualID);
        await createFeedFollow(url);
        console.log(`${url} -> ${name} has been inserted`);
    } else {
        throw new Error(`Unknown command: ${cmdName}.`);
    }
}

export async function handlerFetchFeed(cmdName: string, ...args: string[]) {
    if (cmdName === "feeds") {
        if (args.length > 0) {
            throw new Error("feeds does not take in any arguments.");
        }
        const result = await selectFeed();
        const parsedResult = result.map((item) => [
            `Feed Name: ${item.feeds.name}`,
            `Feed URL:${item.feeds.url}`,
            `Feed Creator: ${item.users.name}`,
        ]);
        for (let feeds of parsedResult) {
            console.log("\n");
            for (let feed of feeds) {
                console.log(feed);
            }
        }
    } else {
        throw new Error(`Unknown command: ${cmdName}.`);
    }
}
export async function handlerFollow(cmdName: string, ...args: string[]) {
    if (cmdName === "follow") {
        if (args.length > 1) {
            throw new Error("Follow takes in only one arg.");
        }
        const url = args[0];
        const result = await createFeedFollow(url);
        console.log(result.feedsName, "has been followed by", result.usersName);
    } else {
        throw new Error(`Unknown command: ${cmdName}.`);
    }
}

export async function handlerFollowing(cmdName: string, ...args: string[]) {
    if (cmdName === "following") {
        if (args.length > 0) {
            throw new Error("Following takes no arg.");
        }
        const result = await getFeedFollowsForUser();
        const config = readConfig();
        const currentUsername = config.currentUserName;
        console.log(currentUsername, "is currently following:");
        const actualResult = result.map((item) => item.feedsName);
        for (const feed of actualResult) {
            console.log("-", feed);
        }
    } else {
        throw new Error(`Unknown command: ${cmdName}.`);
    }
}

export async function handlerUnfollow(cmdName: string, ...args: string[]) {
    if (cmdName === "unfollow") {
        if (args.length > 1) {
            throw new Error("Unfollow takes one arg.");
        }
        const config = readConfig();
        const currentUsername = config.currentUserName;
        const userID = await getUserID(currentUsername);
        const actualID = userID[0].id;
        const url = args[0];
        const feedID = await selectFeedFromURL(url);
        await deleteFeedsFollow(actualID, feedID.id);
    } else {
        throw new Error(`Unknown command: ${cmdName}.`);
    }
}

export async function handlerBrowse(cmdName: string, ...args: string[]) {
    if (cmdName === "browse") {
        if (args.length > 2) {
            throw new Error("Unfollow takes at most one arg.");
        }
        let limit = parseInt(args[0], 10);
        if (!limit) {
            limit = 2;
        }
        const config = readConfig();
        const currentUsername = config.currentUserName;
        const userID = await getUserID(currentUsername);
        const actualID = userID[0].id;
        const result = await getPostsForUser(actualID, limit);
        console.log("Latest posts for", currentUsername, "\n");
        for (const item of result) {
            console.log("Title:", item.title);
            console.log("Description:", item.description);
            console.log("URL:", item.url, "\n");
        }
    } else {
        throw new Error(`Unknown command: ${cmdName}.`);
    }
}
export function registerCommand(
    registry: CommandsRegistry,
    cmdName: string,
    handler: CommandHandler,
) {
    registry[cmdName] = handler;
}

export async function runCommand(
    registry: CommandsRegistry,
    cmdName: string,
    ...args: string[]
) {
    const command = registry[cmdName];

    await command(cmdName, ...args);
}
