// Converts JPG/PNG files in images/ to WebP, deletes the originals,
// and points every reference in the site's HTML, CSS, JS, and XML at the new file.
// share-*.jpg stay JPG: LINE and some other chat apps do not show WebP link previews.

const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const root = path.resolve(__dirname, "..", "..");
const imagesDir = path.join(root, "images");
const MAX_WIDTH = 2400;

const walk = (dir, keep) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name.startsWith(".")) return [];
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full, keep);
    return keep(entry.name) ? [full] : [];
  });

const toUrlPath = (file) => path.relative(root, file).split(path.sep).join("/");
const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

(async () => {
  const sources = walk(imagesDir, (name) => /\.(jpe?g|png)$/i.test(name) && !/^share-/i.test(name));
  if (sources.length === 0) {
    console.log("No JPG or PNG images to convert.");
    return;
  }

  const renames = [];
  for (const src of sources) {
    const out = src.replace(/\.(jpe?g|png)$/i, ".webp");
    const isPng = /\.png$/i.test(src);
    const info = await sharp(src)
      .rotate()
      .resize({ width: MAX_WIDTH, withoutEnlargement: true })
      .webp(isPng ? { quality: 90, alphaQuality: 100, effort: 6 } : { quality: 80, effort: 6 })
      .toFile(out);
    console.log(`${toUrlPath(src)} ${fs.statSync(src).size} -> ${toUrlPath(out)} ${info.size} (${info.width}x${info.height})`);
    fs.unlinkSync(src);
    renames.push([toUrlPath(src), toUrlPath(out)]);
  }

  const pages = walk(root, (name) => /\.(html|css|js|xml)$/i.test(name));
  for (const page of pages) {
    const before = fs.readFileSync(page, "utf8");
    let after = before;
    for (const [from, to] of renames) {
      after = after.replace(new RegExp(escape(from), "g"), to);
    }
    after = after.replace(/(<link[^>]*images\/[^"]+\.webp"[^>]*type=")image\/(?:jpeg|png)"/g, '$1image/webp"');
    if (after !== before) {
      fs.writeFileSync(page, after);
      console.log(`Updated references in ${toUrlPath(page)}`);
    }
  }
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
