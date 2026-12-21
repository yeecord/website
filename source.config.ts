import { defineConfig } from "fumadocs-mdx/config";

export default defineConfig({
  mdxOptions: {
    remarkStructureOptions: {
      filterElement: ({ name }) =>
        name === "Cmd" || name === "SlashCommand" || name === "Card",
    },
    remarkImageOptions: {
      useImport: false,
      external: false,
    },
  },
});
