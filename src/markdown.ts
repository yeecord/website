import type { LLMsOptions } from "fumadocs-core/mdx-plugins";
import { parse, postprocess, preprocess } from "micromark";

const markdown: LLMsOptions = {
  headingIds: false,
  filterElement(node) {
    if (
      node.type !== "mdxJsxFlowElement" &&
      node.type !== "mdxJsxTextElement"
    ) {
      return true;
    }

    switch (node.name) {
      case "Cards":
      case "DiscordChat":
      case "DiscordMessage":
      case "Mention":
      case "div":
      case "p":
      case "span":
        return "children-only";
      case "CommandHeader":
        return true;
      case "Adsense":
        return false;
    }

    // Empty block components illustrate the prose. CommandHeader also reads the page slug.
    return (
      node.type !== "mdxJsxFlowElement" ||
      !node.name ||
      !/^[A-Z]/.test(node.name) ||
      node.attributes.length > 0 ||
      node.children.length > 0
    );
  },
};

export const markdownOptions = { includeProcessedMarkdown: markdown };

export function markdownLinks(
  text: string,
  resolveHref: (href: string) => string,
) {
  const input = preprocess()(text, "utf8", true);
  const events = postprocess(parse().document().write(input));
  let result = "";
  let cursor = 0;

  for (const [kind, token] of events) {
    if (
      kind !== "enter" ||
      (token.type !== "resourceDestinationString" &&
        token.type !== "definitionDestinationString")
    ) {
      continue;
    }

    const href = text.slice(token.start.offset, token.end.offset);

    if (!/^(?:\.{1,2}\/|\/(?!\/)|#)/.test(href)) {
      continue;
    }

    result += text.slice(cursor, token.start.offset) + resolveHref(href);
    cursor = token.end.offset;
  }

  return result + text.slice(cursor);
}
