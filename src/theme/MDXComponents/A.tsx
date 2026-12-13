import React from "react";
import siteConfig from "@generated/docusaurus.config";
import MDXA from "@theme-original/MDXComponents/A";
import type { Props } from "@theme/MDXComponents/A";

type DocLinkProps = Props & { "data-doc-locale"?: string };

export default function DocLink({ "data-doc-locale": locale, href, ...props }: DocLinkProps) {
  // Cross-language links need a full navigation outside the Persian router.
  if (locale === "en" && href?.startsWith(siteConfig.baseUrl + "docs/")) {
    // A standalone --locale fa build serves Persian at the site root.
    const english = href.includes("/fa/docs/")
      ? href.replace("/fa/docs/", "/docs/")
      : new URL(href, siteConfig.url).href;
    return <a {...props} href={english} hrefLang="en" />;
  }
  return <MDXA {...props} href={href} />;
}
