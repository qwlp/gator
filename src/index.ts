import { argv } from "process";
import {
    CommandsRegistry,
    registerCommand,
    handlerLogin,
    runCommand,
    handlerRegister,
    handlerReset,
    handlerUsers,
    handlerFetch,
    handlerInsertFeed,
    handlerFetchFeed,
    handlerFollow,
    handlerFollowing,
    handlerUnfollow,
    handlerBrowse,
} from "./commmand_handler.js";

async function main() {
    const args = argv.slice(3);
    const registry: CommandsRegistry = {};
    registerCommand(registry, "register", handlerRegister);
    registerCommand(registry, "login", handlerLogin);
    registerCommand(registry, "reset", handlerReset);
    registerCommand(registry, "users", handlerUsers);
    registerCommand(registry, "agg", handlerFetch);
    registerCommand(registry, "addfeed", handlerInsertFeed);
    registerCommand(registry, "feeds", handlerFetchFeed);
    registerCommand(registry, "follow", handlerFollow);
    registerCommand(registry, "following", handlerFollowing);
    registerCommand(registry, "unfollow", handlerUnfollow);
    registerCommand(registry, "browse", handlerBrowse);
    await runCommand(registry, argv[2], ...args);
    process.exit(0);
}

main();
