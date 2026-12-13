import { themes as prismThemes } from "prism-react-renderer";
import type { Config } from "@docusaurus/types";
import type * as Preset from "@docusaurus/preset-classic";
import { resolveFallbackLinks } from "./scripts/localeLinks";

// This is a public endpoint, never an API key. An empty value disables the widget.
const assistantApiUrl = process.env.DOCS_ASSISTANT_API_URL || "";
if (assistantApiUrl) {
  const endpoint = new URL(assistantApiUrl);
  const localHost = ["localhost", "127.0.0.1", "[::1]"].includes(endpoint.hostname);
  if (
    (endpoint.protocol !== "https:" && !(localHost && endpoint.protocol === "http:")) ||
    endpoint.username || endpoint.password || endpoint.search || endpoint.hash
  ) {
    throw new Error("DOCS_ASSISTANT_API_URL must be an HTTPS endpoint (HTTP is allowed on localhost), without credentials, query, or fragment.");
  }
}

function nodeReferenceSortName(name: string, nodeNames: ReadonlySet<string>): string {
  if (name === "all-nodes") {
    return "";
  }

  const family = name.replace(/(?:Client|Server)$/, "");
  return nodeNames.has(`${family}Client`) && nodeNames.has(`${family}Server`)
    ? family
    : name;
}

const config: Config = {
  customFields: { assistantApiUrl },
  future: {
    v4: true,
    experimental_faster: true,
  },
  title: "WaterWall",
  tagline: "A modular, chain-based tunneling framework",
  favicon: "img/icon.png",

  // Set the production url of your site here
  url: "https://radkesvat.github.io",
  // Set the /<baseUrl>/ pathname under which your site is served
  // For GitHub pages deployment, it is often '/<projectName>/'
  baseUrl: "/WaterWall-Docs",

  // GitHub pages deployment config.
  // If you aren't using GitHub pages, you don't need these.
  organizationName: "radkesvat", // Usually your GitHub org/user name.
  projectName: "radkesvat.github.io", // Usually your repo name.
  deploymentBranch: "main",
  trailingSlash: false,

  onBrokenLinks: "throw",
  onBrokenMarkdownLinks: "warn",

  markdown: {
    mermaid: true,
  },
  themes: ["@docusaurus/theme-mermaid"],

  // Even if you don't use internationalization, you can use this field to set
  // useful metadata like html lang. For example, if your site is Chinese, you
  // may want to replace "en" with "zh-Hans".
  i18n: {
    defaultLocale: "en",
    locales: ["en", "fa"],
    localeConfigs: {
      en: {
        label: "English",
        htmlLang: "en-US",
        direction: "ltr",
      },
      fa: {
        label: "فارسی",
        htmlLang: "fa-IR",
        direction: "rtl",
      },
    },
  },

  presets: [
    [
      "classic",
      {
        docs: {
          sidebarPath: "./sidebars.ts",
          beforeDefaultRemarkPlugins: [resolveFallbackLinks],
          sidebarItemsGenerator: ({ defaultSidebarItemsGenerator, docs, ...args }) => {
            // Use stable node names so English and Persian share the same order.
            const nodes = docs
              .filter(({ sourceDirName }) => sourceDirName === "02-noderefs")
              .map(({ id }) => ({ id, name: id.slice(id.lastIndexOf("/") + 1) }));
            const nodeNames = new Set(nodes.map(({ name }) => name));
            const alphabet = new Intl.Collator("en", { sensitivity: "base", numeric: true });
            const positions = new Map(
              nodes
                .map((node) => ({ ...node, family: nodeReferenceSortName(node.name, nodeNames) }))
                .sort((a, b) => alphabet.compare(a.family, b.family) || alphabet.compare(a.name, b.name))
                .map(({ id }, index) => [id, index]),
            );

            return defaultSidebarItemsGenerator({
              ...args,
              docs: docs.map((doc) => {
                const sidebarPosition = positions.get(doc.id);
                return sidebarPosition === undefined ? doc : { ...doc, sidebarPosition };
              }),
            });
          },
          // Please change this to your repo.
          // Remove this to remove the "edit this page" links.

          // editUrl:
          //   'https://github.com/facebook/docusaurus/tree/main/packages/create-docusaurus/templates/shared/',
        },
        // blog: {
        //   showReadingTime: true,
        //   // Please change this to your repo.
        //   // Remove this to remove the "edit this page" links.
        //   editUrl:
        //     'https://github.com/facebook/docusaurus/tree/main/packages/create-docusaurus/templates/shared/',
        // },
        theme: {
          customCss: "./src/css/custom.css",
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    // Replace with your project's social card
    image: "img/docusaurus-social-card.jpg",
    navbar: {
      title: "WaterWall",
      logo: {
        alt: "WaterWall Logo",
        src: "img/icon.png",
      },
      items: [
        {
          type: "docSidebar",
          sidebarId: "tutorialSidebar",
          position: "left",
          label: "Docs",
        },
        // {to: '/blog', label: 'Blog', position: 'left'},
        {
          type: "localeDropdown",
          position: "right",
        },
        {
          href: "https://github.com/radkesvat/WaterWall",
          label: "GitHub",
          position: "right",
        },
      ],
    },
    footer: {
      style: "dark",
      links: [
        {
          title: "Docs",
          items: [
            {
              label: "Tutorial",
              to: "/docs/intro",
            },
          ],
        },
        // {
        //   title: 'Community',
        //   items: [
        //     {
        //       label: 'Stack Overflow',
        //       href: 'https://stackoverflow.com/questions/tagged/docusaurus',
        //     },
        //     {
        //       label: 'Discord',
        //       href: 'https://discordapp.com/invite/docusaurus',
        //     },
        //     {
        //       label: 'Twitter',
        //       href: 'https://twitter.com/docusaurus',
        //     },
        //   ],
        // },
        {
          title: "More",
          items: [
            // {
            //   label: 'Blog',
            //   to: '/blog',
            // },
            {
              label: "GitHub",
              href: "https://github.com/radkesvat/WaterWall/",
            },
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} Waterwall Project.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
    },
    colorMode: {
      defaultMode: "dark",
      disableSwitch: false, // Optional: allows users to switch themes
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
