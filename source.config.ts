import { defineConfig } from "fumadocs-mdx/config";

export default defineConfig({
  mdxOptions: {
    remarkImageOptions: {
      useImport: false,
      external: false,
    },
  },
});
