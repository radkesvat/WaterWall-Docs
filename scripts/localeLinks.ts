import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import type { Nodes } from "mdast";

const docs = path.resolve(__dirname, "../docs");
const translations = path.resolve(__dirname, "../i18n/fa/docusaurus-plugin-content-docs/current");

// For an untranslated page Docusaurus reads the English file but indexes its
// translated neighbors under i18n/. Docs-root links search both trees.
export function resolveFallbackLinks() {
  return (tree: Nodes, file: { path: string }) => {
    if (process.env.DOCUSAURUS_CURRENT_LOCALE !== "fa" || !file.path.startsWith(docs + path.sep)) return;
    const directory = path.relative(docs, path.dirname(file.path)).split(path.sep).join("/");
    const sources = new Map<string, string>();

    function visit(node: Nodes) {
      if ("children" in node) node.children.forEach(visit);
      if (node.type !== "link" && node.type !== "definition") return;
      const match = /^(\.{1,2}\/[^?#]+\.mdx?)([?#].*)?$/.exec(node.url);
      if (!match) return;
      const target = path.posix.join(directory, match[1]);
      if (target.startsWith("../")) return;
      const translated = path.join(translations, target);
      if (!existsSync(translated)) return;
      node.url = "/" + target + (match[2] ?? "");
      const fragment = match[2]?.split("#")[1];
      if (node.type !== "link" || !fragment) return;
      // Persian headings can have different IDs. Only explicit shared IDs
      // are stable across languages. Keep other section links in English.
      const source = sources.get(translated) ?? readFileSync(translated, "utf8");
      sources.set(translated, source);
      if (!source.includes(`{#${fragment}}`) && !source.includes(`id="${fragment}"`)) {
        node.data ??= {};
        node.data.hProperties = { ...node.data.hProperties, "data-doc-locale": "en" };
      }
    }

    visit(tree);
  };
}
