import { createFromSource } from "fumadocs-core/search/server";
import type { LoaderConfig } from "fumadocs-core/source";
import type { AppShape, Plugin } from "fumapress";
import SearchDialog from "~/components/search-dialog";
import { searchIndexPath } from "~/search-index";

// 自己匯出靜態的 search index，給 search-dialog 在瀏覽器端搜尋
export function searchPlugin<C extends AppShape>(): Plugin<C> {
  return {
    name: "search",
    providerProps() {
      return { search: { SearchDialog } };
    },
    routes({ createApi }) {
      const server = createFromSource<LoaderConfig>(() => this.getLoader(), {
        buildIndex: async (page) => {
          const [{ title, description }, structuredData] = await Promise.all([
            this.getPageData(page),
            this.getPageStructuredData(page),
          ]);

          return {
            id: page.url,
            title,
            description,
            url: page.url,
            structuredData: structuredData ?? { headings: [], contents: [] },
          };
        },
      });

      createApi({
        render: "static",
        path: searchIndexPath,
        GET: () => server.staticGET(),
      });
    },
  };
}
