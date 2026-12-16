import { expect, test } from "bun:test";
import { localeCodes } from "../i18n/locales";

for (const path of ["", ...localeCodes]) {
  test(`/${path} 的首頁標題和連結`, async () => {
    const html = await Bun.file(
      `dist/public/${path ? path + "/" : ""}index.html`,
    ).text();
    const headings = [];
    const links = [];

    new HTMLRewriter()
      .on("h1, h2, h3", {
        text(chunk) {
          if (chunk.text.trim()) {
            headings.push(chunk.text.trim());
          }
        },
      })
      .on("a", {
        element(element) {
          links.push(element.getAttribute("href"));
        },
      })
      .transform(html);

    expect({ headings, links }).toMatchSnapshot();
  });
}
