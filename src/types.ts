export interface SectionInput {
  type: string;
  heading?: string;
  body?: string;
  items?: string[];
}

export interface RenderRequest {
  tenantId: string;
  themeId: string;
  pageTitle: string;
  sections: SectionInput[];
}

export interface ThemeDefinition {
  id: string;
  name: string;
  fontFamily: string;
  accentColor: string;
  backgroundColor: string;
  containerClass: string;
}

export interface RenderedPage {
  html: string;
  metadata: {
    tenantId: string;
    themeId: string;
    sectionCount: number;
    generatedAt: string;
    checksum: string;
  };
}
