import type { ThemeDefinition } from "./types.js";

export class ThemeCatalog {
  private readonly themesById: Map<string, ThemeDefinition>;

  public constructor(themes: ThemeDefinition[]) {
    this.themesById = new Map(themes.map((theme) => [theme.id, theme]));
  }

  public list(): ThemeDefinition[] {
    return [...this.themesById.values()];
  }

  public get(themeId: string): ThemeDefinition {
    const theme = this.themesById.get(themeId);
    if (!theme) {
      throw new Error(`theme ${themeId} is not configured`);
    }

    return theme;
  }
}
