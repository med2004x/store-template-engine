import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { z } from "zod";
import type { ThemeDefinition } from "./types.js";

const envSchema = z.object({
  APP_PORT: z.coerce.number().int().positive().default(8076),
  THEME_CONFIG_PATH: z.string().min(1).default("src/config/themes.json"),
});

const themeSchema = z.array(
  z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    fontFamily: z.string().min(1),
    accentColor: z.string().min(1),
    backgroundColor: z.string().min(1),
    containerClass: z.string().min(1),
  }),
);

export interface AppConfig {
  appPort: number;
  themeConfigPath: string;
}

export function loadConfig(rawEnv: NodeJS.ProcessEnv = process.env): AppConfig {
  const parsed = envSchema.parse(rawEnv);
  return {
    appPort: parsed.APP_PORT,
    themeConfigPath: parsed.THEME_CONFIG_PATH,
  };
}

export function loadThemes(themeConfigPath: string): ThemeDefinition[] {
  const absolutePath = resolve(process.cwd(), themeConfigPath);
  const fileContent = readFileSync(absolutePath, "utf8");
  return themeSchema.parse(JSON.parse(fileContent));
}
