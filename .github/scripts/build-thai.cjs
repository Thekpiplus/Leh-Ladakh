// Builds the published pages from the bilingual sources in src/.
// Edit src/ and run: node .github/scripts/build-thai.cjs
// The Pages workflow runs the same script on every push to main.
//
// For each src page that carries data-title-th it writes an English-only page
// at the matching root path, a Thai page under th/, keeps the hreflang links
// and the EN / ไทย switch in step, and refreshes sitemap.xml.

const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..", "..");
const ORIGIN = "https://lehspirit.com";
const SKIP_DIRS = new Set(["th", "images", "node_modules"]);
const LABELS = {
  Primary: "เมนูหลัก",
  Language: "ภาษา",
  Breadcrumb: "เส้นทางนำทาง",
  "On this site": "ในเว็บไซต์นี้",
};
const TEXTS = [
  [">Skip to content</a>", ">ข้ามไปยังเนื้อหา</a>"],
  [
    "<p>The day sketch needs JavaScript. The drives above still read without it.</p>",
    "<p>ตัวจัดวันต้องใช้ JavaScript แต่ยังอ่านเส้นทางด้านบนได้ตามปกติ</p>",
  ],
  [/(<span id="days-nights">)(\d+) nights?</, "$1$2 คืน<"],
];

const read = (file) => (fs.existsSync(file) ? fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n") : null);
const write = (file, text) => {
  if (read(file) === text) return false;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
  console.log(`Updated ${path.relative(root, file).split(path.sep).join("/")}`);
  return true;
};

const walk = (dir) =>
  fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((entry) => {
    if (entry.name.startsWith(".")) return [];
    const rel = dir ? `${dir}/${entry.name}` : entry.name;
    if (entry.isDirectory()) return !dir && SKIP_DIRS.has(entry.name) ? [] : walk(rel);
    return entry.name.endsWith(".html") ? [rel] : [];
  });

const urlPath = (file) => "/" + file.replace(/(^|\/)index\.html$/, "$1");
const decode = (s) =>
  s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const plain = (html) => decode(html.replace(/<br\s*\/?>/g, " ").replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();

const TAG = /<[a-zA-Z][^>]*>/g;
const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}="([^"]*)"`));
  return m ? m[1] : null;
};
const setAttr = (tag, name, value) => tag.replace(new RegExp(`(\\s${name}=")[^"]*(")`), (_, a, b) => a + value + b);
const dropAttr = (tag, name) => tag.replace(new RegExp(`\\s+${name}="[^"]*"`), "");

// Finds every <span class="en|th"> with its extent, allowing nested spans.
function spans(html) {
  const found = [];
  const open = /<span class="(en|th)">/g;
  let m;
  while ((m = open.exec(html))) {
    const start = m.index + m[0].length;
    const re = /<(\/?)span\b[^>]*>/g;
    re.lastIndex = start;
    let depth = 1;
    let t;
    while ((t = re.exec(html))) {
      depth += t[1] ? -1 : 1;
      if (!depth) break;
    }
    if (!t) throw new Error(`Unclosed <span class="${m[1]}"> near: ${html.slice(start, start + 80)}`);
    found.push({ lang: m[1], from: m.index, to: re.lastIndex, inner: html.slice(start, t.index) });
    open.lastIndex = re.lastIndex;
  }
  return found;
}

const pages = walk("src")
  .map((f) => f.slice(4))
  .filter((f) => /data-title-th="/.test(read(path.join(root, "src", f))))
  .sort((a, b) => (a === "index.html" ? -1 : b === "index.html" ? 1 : 0));
const pagePaths = new Set(pages.map(urlPath));

// Keeps the spans of `keep` and drops the spans of the other language.
function stripOther(html, keep) {
  const all = spans(html);
  let body = "";
  let at = 0;
  for (const s of all) {
    if (s.lang === keep) continue;
    let from = s.from;
    while (from > at && /\s/.test(html[from - 1])) from--;
    const keepGap = /\S/.test(html[s.to] || " ") && !/<(?![/])[^<>]*>$/.test(html.slice(Math.max(0, from - 200), from));
    body += html.slice(at, keepGap ? s.from : from);
    at = s.to;
  }
  return body + html.slice(at);
}

const TRANSLATION_ATTRS = [
  "data-en",
  "data-th",
  "data-alt-en",
  "data-alt-th",
  "data-ph-en",
  "data-ph-th",
  "data-label-en",
  "data-label-th",
  "data-title-en",
  "data-title-th",
];

function switcher(lang, p) {
  const link = (code, href, text) =>
    `<a class="lang-btn" href="${href}" hreflang="${code}" lang="${code}" data-set-lang="${code}"${code === lang ? ' aria-current="true"' : ""}>${text}</a>`;
  return (html) =>
    html.replace(/(<div class="lang-switch"[^>]*>)(\s*)[\s\S]*?(\s*<\/div>)/, (_, a, gap, z) =>
      [a, gap, link("en", p, "EN"), gap, link("th", `/th${p}`, "ไทย"), z].join("")
    );
}

function pairEnglish(html, file) {
  const p = urlPath(file);
  const en = ORIGIN + p;
  const links = [
    `<link rel="canonical" href="${en}" />`,
    `<link rel="alternate" hreflang="en" href="${en}" />`,
    `<link rel="alternate" hreflang="th" href="${ORIGIN}/th${p}" />`,
    `<link rel="alternate" hreflang="x-default" href="${en}" />`,
  ];
  if (!/<link rel="canonical"[^>]*>/.test(html)) throw new Error(`${file}: missing canonical link`);
  const out = html
    .replace(/[ \t]*<link rel="alternate" hreflang="[^"]*"[^>]*>\n/g, "")
    .replace(/([ \t]*)<link rel="canonical"[^>]*>/, (_, pad) => pad + links.join("\n" + pad));
  return switcher("en", p)(out);
}

// Internal link as seen from th/: pages move under /th/, assets stay at the root.
function resolve(ref, file) {
  if (!ref || /^(#|[a-z][a-z0-9+.-]*:|\/\/)/i.test(ref)) return ref;
  const u = new URL(ref, `${ORIGIN}/${file}`);
  const p = u.pathname;
  return (pagePaths.has(p) ? `/th${p}` : p) + u.search + u.hash;
}

function absolute(url) {
  if (!url.startsWith(ORIGIN + "/")) return url;
  const u = new URL(url);
  return pagePaths.has(u.pathname) ? `${ORIGIN}/th${u.pathname}${u.search}${u.hash}` : url;
}

function buildThai(html, file) {
  const p = urlPath(file);
  const titleTag = html.match(/<title[^>]*>/)[0];
  const titleTh = attr(titleTag, "data-title-th");
  const descTag = [...html.matchAll(/<meta[^>]*name="description"[^>]*>/g)].map((m) => m[0])[0];
  const descTh = descTag && attr(descTag, "data-th");
  if (!descTh) throw new Error(`${file}: missing data-th on the meta description`);

  const all = spans(html);
  const dict = new Map();
  all.forEach((s, i) => {
    if (s.lang === "en" && all[i + 1] && all[i + 1].lang === "th") dict.set(plain(s.inner), plain(all[i + 1].inner));
  });
  const tr = (text) => dict.get(text) || text;

  let body = stripOther(html, "th");

  const h1 = body.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
  const headline = h1 ? plain(h1[1]) : decode(titleTh);
  const pairsOf = (re, a, b) =>
    [...body.matchAll(re)].map((m) => [plain((m[0].match(a) || [])[1] || ""), plain((m[0].match(b) || [])[1] || "")]);
  const faq = pairsOf(/<article class="answer">[\s\S]*?<\/article>/g, /<h3[^>]*>([\s\S]*?)<\/h3>/, /<p[^>]*>([\s\S]*?)<\/p>/);
  const crumbsBlock = (body.match(/<nav class="crumbs"[\s\S]*?<\/nav>/) || [""])[0];
  const crumbs = spans(crumbsBlock).map((s) => plain(s.inner));

  const fixNode = (node) => {
    for (const key of ["@id", "url", "mainEntityOfPage", "item"]) {
      if (typeof node[key] === "string") node[key] = absolute(node[key]);
    }
    if ("inLanguage" in node) node.inLanguage = "th";
    return node;
  };

  body = body
    .replace(/\n?[ \t]*<!--[\s\S]*?-->/g, "")
    .replace(/(<script type="application\/ld\+json"[^>]*>)([\s\S]*?)<\/script>/, (_, open, json) => {
      const data = JSON.parse(json);
      for (const node of data["@graph"] || [data]) {
        const types = [].concat(node["@type"] || []);
        if (types.includes("Organization") || types.includes("LocalBusiness")) {
          if (node.description) node.description = decode(descTh);
          continue;
        }
        fixNode(node);
        if (types.some((type) => /Page$|Article|WebSite|WebPage/.test(type))) {
          if (node.name) node.name = decode(titleTh);
          if (node.description) node.description = decode(descTh);
          if (node.headline) node.headline = headline;
        }
        if (node["@type"] === "BreadcrumbList") {
          node.itemListElement.forEach((item, i) => {
            fixNode(item);
            item.name = crumbs[i] || tr(item.name);
          });
        }
        if (node["@type"] === "FAQPage") {
          if (faq.length) {
            node.mainEntity = faq.map(([q, a]) => ({
              "@type": "Question",
              name: q,
              acceptedAnswer: { "@type": "Answer", text: a },
            }));
          }
        }
      }
      const text = JSON.stringify(data, null, 2).replace(/</g, "\\u003c").replace(/^/gm, "      ");
      return `${open}\n${text}\n    </script>`;
    });

  // <p data-th-h1> becomes a small lead line inside the following <h1>.
  body = body.replace(/<p class="([^"]*)" data-th-h1>([\s\S]*?)<\/p>\s*<h1>(\s*)/, '<h1 class="has-lead"><span class="$1 h1-lead">$2</span> ');

  body = body.replace(/<title[^>]*>[\s\S]*?<\/title>/, () => `<title>${titleTh}</title>`);
  body = body.replace('<html lang="en" data-lang="en">', '<html lang="th" data-lang="th">');
  body = body.replace("<!DOCTYPE html>", "<!DOCTYPE html>\n<!-- Built by .github/scripts/build-thai.cjs. Edit the matching page in src/ instead. -->");
  body = body.replace(
    /family=IBM\+Plex\+Sans\+Thai\+Looped:wght@400;500&family=Noto\+Serif\+Thai:wght@300;400;500&family=Taviraj:ital,wght@0,400;0,500;1,400&/,
    ""
  );
  body = body.replace(/<link rel="stylesheet" href="[^"]*styles\.css/, (tag) =>
    [
      '<link rel="preload" href="/fonts/taviraj-400-thai.woff2" as="font" type="font/woff2" crossorigin />',
      '<link rel="preload" href="/fonts/taviraj-400-latin.woff2" as="font" type="font/woff2" crossorigin />',
      '<link rel="preload" href="/fonts/taviraj-500-thai.woff2" as="font" type="font/woff2" crossorigin />',
      '<link rel="preload" href="/fonts/taviraj-500-latin.woff2" as="font" type="font/woff2" crossorigin />',
      '<link rel="preload" href="/fonts/taviraj-italic-400-thai.woff2" as="font" type="font/woff2" crossorigin />',
      '<link rel="preload" href="/fonts/taviraj-italic-400-latin.woff2" as="font" type="font/woff2" crossorigin />',
      '<link rel="preload" href="/fonts/noto-serif-thai-thai.woff2" as="font" type="font/woff2" crossorigin />',
      '<link rel="preload" href="/fonts/noto-serif-thai-latin.woff2" as="font" type="font/woff2" crossorigin />',
      '<link rel="preload" href="/fonts/plex-thai-looped-400-thai.woff2" as="font" type="font/woff2" crossorigin />',
      '<link rel="preload" href="/fonts/plex-thai-looped-400-latin.woff2" as="font" type="font/woff2" crossorigin />',
      '<link rel="preload" href="/fonts/plex-thai-looped-500-thai.woff2" as="font" type="font/woff2" crossorigin />',
      '<link rel="preload" href="/fonts/plex-thai-looped-500-latin.woff2" as="font" type="font/woff2" crossorigin />',
      tag,
    ].join("\n    ")
  );

  body = body.replace(TAG, (tag) => {
    let t = tag;
    const swap = (target, from) => {
      const v = attr(t, from);
      if (v !== null) t = setAttr(t, target, v);
    };
    swap("content", "data-th");
    swap("alt", "data-alt-th");
    swap("placeholder", "data-ph-th");
    const label = attr(t, "aria-label");
    if (label !== null) t = setAttr(t, "aria-label", attr(t, "data-label-th") || LABELS[label] || label);
    for (const name of ["data-en", "data-th", "data-alt-en", "data-alt-th", "data-ph-en", "data-ph-th", "data-label-en", "data-label-th"]) {
      t = dropAttr(t, name);
    }
    const meta = attr(t, "property") || attr(t, "name");
    const social = {
      "og:title": titleTh,
      "twitter:title": titleTh,
      "og:description": descTh,
      "twitter:description": descTh,
      "og:url": `${ORIGIN}/th${p}`,
      "og:locale": "th_TH",
      "og:locale:alternate": "en_US",
    }[meta];
    if (social) t = setAttr(t, "content", social);
    if (/rel="canonical"/.test(t)) return setAttr(t, "href", `${ORIGIN}/th${p}`);
    for (const name of ["href", "src"]) {
      const v = attr(t, name);
      if (v) t = setAttr(t, name, resolve(v, file));
    }
    for (const name of ["srcset", "imagesrcset"]) {
      const v = attr(t, name);
      if (v) t = setAttr(t, name, v.split(",").map((c) => c.trim().replace(/^\S+/, (u) => resolve(u, file))).join(", "));
    }
    return t;
  });
  for (const [a, b] of TEXTS) body = body.replace(a, b);
  body = body.replace(
    /(<link rel="alternate" type="text\/markdown" href="https:\/\/lehspirit\.com\/)([^"]+)(")/,
    (_, a, file, z) => a + "th/" + file + z
  );
  return switcher("th", p)(body);
}

function buildEnglish(html, file) {
  const titleTag = html.match(/<title[^>]*>/)[0];
  const titleEn = attr(titleTag, "data-title-en") || plain(html.match(/<title[^>]*>([\s\S]*?)<\/title>/)[1]);
  let body = stripOther(html, "en").replace(/\n?[ \t]*<!--[\s\S]*?-->/g, "");

  // <p data-th-h1> becomes a small lead line inside the following <h1>.
  body = body.replace(/<p class="([^"]*)" data-th-h1>([\s\S]*?)<\/p>\s*<h1>(\s*)/, '<h1 class="has-lead"><span class="$1 h1-lead">$2</span> ');
  body = body.replace(/<title[^>]*>[\s\S]*?<\/title>/, () => `<title>${titleEn}</title>`);
  body = body.replace("<!DOCTYPE html>", "<!DOCTYPE html>\n<!-- Built by .github/scripts/build-thai.cjs. Edit the matching page in src/ instead. -->");
  body = body.replace(
    /family=IBM\+Plex\+Sans\+Thai\+Looped:wght@400;500&family=Noto\+Serif\+Thai:wght@300;400;500&family=Taviraj:ital,wght@0,400;0,500;1,400&/,
    ""
  );

  body = body.replace(TAG, (tag) => {
    let t = tag;
    const swap = (target, from) => {
      const v = attr(t, from);
      if (v !== null) t = setAttr(t, target, v);
    };
    swap("content", "data-en");
    swap("alt", "data-alt-en");
    swap("placeholder", "data-ph-en");
    const label = attr(t, "aria-label");
    if (label !== null && attr(t, "data-label-en")) t = setAttr(t, "aria-label", attr(t, "data-label-en"));
    for (const name of TRANSLATION_ATTRS) t = dropAttr(t, name);
    return t;
  });
  return switcher("en", urlPath(file))(body);
}

const sitemapFile = path.join(root, "sitemap.xml");
const oldMap = read(sitemapFile) || "";
const dates = new Map([...oldMap.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)].map((m) => [m[1], m[2]]));
const today = new Date().toISOString().slice(0, 10);
const content = (s) => (s || "").replace(/\?v=[\w.-]+/g, "");
const order = [...new Set([...dates.keys(), ...pages.map((f) => ORIGIN + urlPath(f))])];

const listed = new Map();
for (const file of pages) {
  const source = pairEnglish(read(path.join(root, "src", file)), file);
  write(path.join(root, "src", file), source);
  const published = path.join(root, file);
  const en = buildEnglish(source, file);
  const enChanged = content(read(published)) !== content(en);
  write(published, en);
  const out = path.join(root, "th", file);
  const th = buildThai(source, file);
  const changed = content(read(out)) !== content(th);
  write(out, th);
  const url = ORIGIN + urlPath(file);
  listed.set(url, enChanged || !dates.has(url) ? today : dates.get(url));
  const thUrl = `${ORIGIN}/th${urlPath(file)}`;
  listed.set(thUrl, changed || !dates.has(thUrl) ? today : dates.get(thUrl));
}
for (const url of listed.keys()) if (!order.includes(url)) order.push(url);

for (const file of walk("th")) {
  const src = file.slice(3);
  if (!pages.includes(src)) {
    fs.unlinkSync(path.join(root, file));
    console.log(`Removed ${file}`);
  }
}

const pairOf = (url) => {
  const pathName = url.slice(ORIGIN.length) || "/";
  const thai = pathName === "/th/" || pathName.startsWith("/th/");
  const bare = thai ? (pathName === "/th/" ? "/" : pathName.slice(3)) : pathName;
  return {
    en: ORIGIN + bare,
    th: bare === "/" ? `${ORIGIN}/th/` : `${ORIGIN}/th${bare}`,
  };
};
const entries = order
  .filter((u) => listed.has(u))
  .map((u) => {
    const pair = pairOf(u);
    return [
      "  <url>",
      `    <loc>${u}</loc>`,
      `    <lastmod>${listed.get(u)}</lastmod>`,
      `    <xhtml:link rel="alternate" hreflang="en" href="${pair.en}" />`,
      `    <xhtml:link rel="alternate" hreflang="th" href="${pair.th}" />`,
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${pair.en}" />`,
      "  </url>",
      "",
    ].join("\n");
  })
  .join("");
write(
  sitemapFile,
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries}</urlset>\n`
);
