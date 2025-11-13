import { XMLParser } from "fast-xml-parser";
import { selectNextFeed, updateFeed } from "./lib/db/queries/feeds";
import { createPost } from "./lib/db/queries/posts";

type RSSFeed = {
    channel: {
        title: string;
        link: string;
        description: string;
        item: RSSItem[];
    };
};

type RSSItem = {
    title: string;
    link: string;
    description: string;
    pubDate: string;
};

export async function fetchFeed(feedURL: string) {
    const response = await fetch(feedURL, {
        method: "GET",
        headers: {
            "User-Agent": "gator",
        },
    });
    const responseString = await response.text();
    const parser = new XMLParser();
    const parsedResponse = parser.parse(responseString);
    if (!("channel" in parsedResponse.rss)) {
        throw new Error("Channel field does not exist.");
    }
    if (!("item" in parsedResponse.rss.channel)) {
        throw new Error("Item field does not exist.");
    }
    const data: RSSFeed = {
        channel: {
            title: parsedResponse.rss.channel.title,
            link: parsedResponse.rss.channel.link,
            description: parsedResponse.rss.channel.description,
            item: [],
        },
    };
    if (Array.isArray(parsedResponse.rss.channel.item)) {
        for (const item of parsedResponse.rss.channel.item) {
            data.channel.item.push(item);
        }
    }

    return data;
}

export async function markFeedFetch(feedID: string) {
    const result = updateFeed(feedID);
    return result;
}

export async function getNextFeedToFetch() {
    const result = await selectNextFeed();
    return result;
}

export async function scrapeFeed() {
    const nextFeed = await getNextFeedToFetch();
    await markFeedFetch(nextFeed.id);
    const feed = await fetchFeed(nextFeed.url);
    for (const item of feed.channel.item) {
        if (item.title !== "") {
            await createPost(
                feed.channel.title,
                feed.channel.link,
                feed.channel.description,
                nextFeed.id,
            );
            console.log(`Added ${item.title} to post database`);
        }
    }
}

export function parseDuration(durationStr: string): number {
    const regex = /^(\d+)(ms|s|m|h)$/;
    const match = durationStr.match(regex);

    if (!match) {
        return 0;
    }

    const num = parseInt(match[1], 10);
    const time = match[2];
    switch (time) {
        case "ms":
            return num;
        case "s":
            return num * 1000;
        case "m":
            return num * 60 * 1000;
        case "h":
            return num * 60 * 60 * 1000;
        default:
            return num;
    }
}
