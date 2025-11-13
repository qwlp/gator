import fs from "fs";
import os from "os";
import path from "path";

export type Config = {
  dbUrl: string;
  currentUserName: string;
};

export function setUser(user: string) {
  const currentConfig = readConfig();
  currentConfig.currentUserName = user;
  writeConfig(currentConfig);
}

export function readConfig() {
  const filePath = getConfigFilePath();
  const file = fs.readFileSync(filePath, { encoding: "utf-8" });
  const fileString = JSON.parse(file);
  return validateConfig(fileString);
}

function getConfigFilePath(): string {
  const homeDir: string = os.homedir();
  return path.join(homeDir, ".gatorconfig.json");
}

function writeConfig(cfg: Config): void {
  const rawConfig = {
      "db_url": cfg.dbUrl,
      "current_user_name": cfg.currentUserName
  }
  fs.writeFileSync(getConfigFilePath(), JSON.stringify(rawConfig));
}

function validateConfig(rawConfig: any): Config {
  if (!rawConfig.db_url || typeof rawConfig.db_url !== "string") {
    throw new Error("db_url is required in config file");
  }
  if (
    !rawConfig.current_user_name ||
    typeof rawConfig.current_user_name !== "string"
  ) {
    throw new Error("current_user_name is required in config file");
  }
  return {
    dbUrl: rawConfig.db_url,
    currentUserName: rawConfig.current_user_name,
  };
}
