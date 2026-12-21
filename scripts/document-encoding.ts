import { globSync, readFileSync, writeFileSync } from "node:fs";

// Workers Static Assets omits the charset on deployed files. https://github.com/cloudflare/workers-sdk/issues/9599
const bom = Buffer.from("\uFEFF");
const documents = globSync(["dist/public/**/*.md", "dist/public/llms*.txt"]);

for (const path of documents) {
  const bytes = readFileSync(path);

  if (!bytes.subarray(0, bom.length).equals(bom)) {
    writeFileSync(path, Buffer.concat([bom, bytes]));
  }
}
