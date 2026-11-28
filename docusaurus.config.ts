import { themes as prismThemes } from "prism-react-renderer";
import type { Config } from "@docusaurus/types";
import type * as Preset from "@docusaurus/preset-classic";

const REPO = "https://github.com/VirtualGPU/VirtualGPU";

const config: Config = {
  title: "VirtualGPU",
  tagline: "Predict which GPU kernel variant is faster, without the GPU.",
  favicon: "img/favicon.png",

  url: "https://docs.virtualgpu.site",
  baseUrl: "/",

  onBrokenLinks: "throw",
  onBrokenAnchors: "warn",

  markdown: {
    // The pages come from the VirtualGPU repo as plain markdown.
    format: "detect",
    hooks: { onBrokenMarkdownLinks: "throw" },
  },

  i18n: {
    defaultLocale: "en",
    locales: ["en"],
  },

  presets: [
    [
      "classic",
      {
        docs: {
          sidebarPath: "./sidebars.ts",
          routeBasePath: "/",
        },
        blog: false,
        theme: {
          customCss: "./src/css/custom.css",
        },
      } satisfies Preset.Options,
    ],
  ],

  themes: [
    [
      "@easyops-cn/docusaurus-search-local",
      {
        hashed: true,
        indexBlog: false,
        docsRouteBasePath: ["/"],
        highlightSearchTermsOnTargetPage: true,
        explicitSearchResultPath: true,
      },
    ],
  ],

  themeConfig: {
    colorMode: {
      respectPrefersColorScheme: true,
    },
    docs: {
      sidebar: { hideable: false, autoCollapseCategories: true },
    },
    navbar: {
      title: "VirtualGPU",
      logo: {
        alt: "VirtualGPU",
        src: "img/logo.svg",
        href: "https://virtualgpu.site",
        target: "_self",
      },
      items: [
        {
          type: "docSidebar",
          sidebarId: "docs",
          position: "left",
          label: "Docs",
        },
        { to: "/design", position: "left", label: "Design" },
        { to: "/results/v0.2", position: "left", label: "Results" },
        { to: "/roadmap", position: "left", label: "Roadmap" },
        { to: "/changelog", position: "left", label: "Changelog" },
        { type: "search", position: "right" },
        {
          href: REPO,
          position: "right",
          className: "navbar-github-link",
          "aria-label": "GitHub",
        },
      ],
    },
    footer: {
      style: "dark",
      links: [
        {
          title: "Docs",
          items: [
            { label: "Overview", to: "/intro" },
            { label: "Design", to: "/design" },
            {
              label: "Contribute a profile",
              to: "/guides/contributing-a-profile",
            },
            { label: "Roadmap", to: "/roadmap" },
          ],
        },
        {
          title: "Code",
          items: [
            { label: "VirtualGPU", href: REPO },
            { label: "Releases", href: `${REPO}/releases` },
            { label: "Docs", href: "https://github.com/VirtualGPU/Docs" },
          ],
        },
        {
          title: "Help",
          items: [
            { label: "Report a bug", href: `${REPO}/issues/new/choose` },
            {
              label: "Security",
              href: "https://github.com/VirtualGPU/.github/blob/main/SECURITY.md",
            },
            { label: "Email", href: "mailto:mail@virtualgpu.site" },
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} Luke Gustafson. VirtualGPU is licensed under the Apache License, Version 2.0.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.oneDark,
      additionalLanguages: ["bash", "json", "python", "rust", "toml", "yaml"],
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
