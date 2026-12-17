import { relative } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import { getPluginApi } from "@vitejs/plugin-rsc";
import mdx from "fumadocs-mdx/vite";
import press from "fumapress/vite";
import type { Plugin } from "vite";
import { defineConfig } from "waku/config";

/**
 * Gives every client component its own server chunk, so each page preloads only the client code it renders.
 * Waku groups client components by the server chunk that imports them (https://github.com/wakujs/waku/pull/1653), and Fumapress imports most of them from Waku's server entry.
 */
function splitClientReferences(): Plugin {
  let clientReferences: Record<string, unknown> = {};
  let root = "";

  return {
    name: "yeecord:split-client-references",
    configResolved(config) {
      const api = getPluginApi(config);

      if (api) {
        clientReferences = api.manager.clientReferenceMetaMap;
      }

      root = config.root;
    },
    configEnvironment(name) {
      if (name !== "rsc") {
        return;
      }

      return {
        build: {
          rolldownOptions: {
            output: {
              codeSplitting: {
                groups: [
                  {
                    name: (id) =>
                      id in clientReferences
                        ? `client-${relative(root, id).replaceAll(/[^\w.-]+/g, "_")}`
                        : null,
                  },
                ],
              },
            },
          },
        },
      };
    },
  };
}

export default defineConfig({
  vite: {
    // Waku bakes a random WAKU_BUILD_ID per build; the client reloads whenever a
    // fetched RSC's _buildId differs from the client bundle's. During a Cloudflare
    // Pages deploy the edge briefly mixes old/new bundles + RSC, so the mismatch
    // fires an endless reload loop. Pinning it to a constant kills the mismatch;
    // a genuinely missing chunk still self-heals once via vite:preloadError.
    // ponytail: constant means stale tabs never force-reload, fine for a content
    // site; for a precise single reload pass onBuildIdMismatch to the Router.
    define: {
      "import.meta.env.WAKU_BUILD_ID": JSON.stringify("yeecord"),
    },
    optimizeDeps: {
      exclude: ["lucide-react"],
    },
    resolve: {
      tsconfigPaths: true,
      dedupe: ["fumadocs-ui", "fumadocs-core"],
    },
    plugins: [press(), mdx(), tailwindcss(), splitClientReferences()],
  },
});
