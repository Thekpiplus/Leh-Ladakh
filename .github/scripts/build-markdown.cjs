// Writes a Markdown twin next to each public HTML page so agents can read
// the site without the chrome. Run after build-thai.cjs.

const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..", "..");
const SKIP = new Set(["src", "th/src"]);

const read = (file) => fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const decode = (s) =>
  s
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

const walk = (dir) =>
  fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((entry) => {
    if (entry.name.startsWith(".")) return [];
    const rel = dir ? `${dir}/${entry.name}` : entry.name;
    if (entry.isDirectory()) return rel === "src" || rel === "images" ? [] : walk(rel);
    return entry.name.endsWith(".html") ? [rel] : [];
  });

const inner = (html, tag) => {
  const m = html.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "i"));
  return m ? m[1] : "";
};

const text = (html) =>
  decode(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/<style[\s\S]*?<\/style>/gi, "")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/(p|div|h[1-6]|li|tr|section|article|header|footer)>/gi, "\n")
      .replace(/<li[^>]*>/gi, "- ")
      .replace(/<h1[^>]*>/gi, "# ")
      .replace(/<h2[^>]*>/gi, "## ")
      .replace(/<h3[^>]*>/gi, "### ")
      .replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, "[$2]($1)")
      .replace(/<[^>]+>/g, "")
  )
    .replace(/^[ \t]+/gm, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

const mdPath = (file) => file.replace(/(^|\/)index\.html$/, "$1index.md").replace(/\.html$/, ".md");

for (const file of walk("")) {
  if (file === "404.html" || file.startsWith("google")) continue;
  const html = read(path.join(root, file));
  const title = text(inner(html, "title")) || "Leh Spirit";
  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/);
  const description = descMatch ? decode(descMatch[1]) : "";
  const main = html.match(/<main[\s\S]*?<\/main>/i);
  const body = text(main ? main[0] : html);
  const canonical = (html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1] || "";
  const out = [`# ${title}`, "", description ? `> ${description}` : "", description ? "" : null, canonical ? `Canonical: ${canonical}` : "", "", body, ""]
    .filter((line) => line !== null)
    .join("\n")
    .replace(/\n{3,}/g, "\n\n");
  const dest = path.join(root, mdPath(file));
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const prev = fs.existsSync(dest) ? read(dest) : null;
  if (prev !== out) {
    fs.writeFileSync(dest, out);
    console.log(`Updated ${mdPath(file)}`);
  }
}
