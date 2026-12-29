/* WebMCP tools for in-browser agents. Safe to load on every page. */
(function () {
  if (window.__lehWebmcp) return;
  window.__lehWebmcp = true;

  const contacts = {
    site: "https://lehspirit.com/",
    about: "https://lehspirit.com/about.html",
    contact: "https://lehspirit.com/contact.html",
    terms: "https://lehspirit.com/terms.html",
    privacy: "https://lehspirit.com/privacy.html",
    people: [
      { name: "Tashi", telephone: "+91 95968 24268", whatsapp: "https://wa.me/919596824268" },
      { name: "Tengeleck", telephone: "+91 88991 14489", whatsapp: "https://wa.me/918899114489" },
      { name: "Isara", telephone: "+66 82 635 6266", whatsapp: "https://wa.me/66826356266", area: "Thailand" },
    ],
  };

  const journey = {
    days: 8,
    nights: 7,
    route: "Leh → Lamayuru → the monastery trail → Pangong → Nubra → Leh",
    url: "https://lehspirit.com/#journey",
    note: "This is a sample. High roads can change with the weather, the road, health, and local rules.",
  };

  const pages = [
    { title: "Home", url: "https://lehspirit.com/" },
    { title: "About", url: "https://lehspirit.com/about.html" },
    { title: "Contact", url: "https://lehspirit.com/contact.html" },
    { title: "Terms", url: "https://lehspirit.com/terms.html" },
    { title: "Privacy", url: "https://lehspirit.com/privacy.html" },
    { title: "Road signs", url: "https://lehspirit.com/stories/road-signs.html" },
    { title: "Unfinished houses", url: "https://lehspirit.com/stories/ladakh-houses.html" },
  ];

  const tools = [
    {
      name: "get_contacts",
      description: "Return Leh Spirit phone and WhatsApp contacts, plus the about, contact, terms, and privacy pages.",
      inputSchema: { type: "object", properties: {} },
      execute: async function () {
        return contacts;
      },
    },
    {
      name: "get_journey",
      description: "Return the sample eight-day Leh and Ladakh journey published on Leh Spirit.",
      inputSchema: { type: "object", properties: {} },
      execute: async function () {
        return journey;
      },
    },
    {
      name: "list_pages",
      description: "List the public pages an agent should read on lehspirit.com.",
      inputSchema: { type: "object", properties: {} },
      execute: async function () {
        return { pages: pages };
      },
    },
  ];

  const registerOn = (api) => {
    if (!api || typeof api.registerTool !== "function") return;
    tools.forEach((tool) => {
      try {
        api.registerTool(tool);
      } catch (err) {
        /* already registered */
      }
    });
  };

  const start = () => {
    registerOn(window.toolManager);
    registerOn(document.modelContext);
    registerOn(navigator.modelContext);
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
  window.addEventListener("load", start);
  let tries = 0;
  const poll = setInterval(function () {
    start();
    if (++tries >= 20) clearInterval(poll);
  }, 150);
})();
