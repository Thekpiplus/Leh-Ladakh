/* Lenis smooth scroll for the mouse wheel. Touch stays native. */

(function () {
  if (typeof Lenis !== "function") return;

  const lenis = new Lenis({
    autoRaf: true,
    anchors: false,
    smoothWheel: true,
    syncTouch: false,
    respectReducedMotion: true,
    stopInertiaOnNavigate: true,
  });

  const scrollToHash = (hash) => {
    const id = decodeURIComponent(hash.replace(/^#/, ""));
    if (!id || id === "top") {
      lenis.scrollTo(0);
      return true;
    }
    const target = document.getElementById(id);
    if (!target) return false;
    lenis.scrollTo(target);
    return true;
  };

  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest("a[href]");
    if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
    let url;
    try {
      url = new URL(link.href, location.href);
    } catch (err) {
      return;
    }
    if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash) return;
    if (!scrollToHash(url.hash)) return;
    event.preventDefault();
    if (location.hash !== url.hash) history.pushState(null, "", url.hash);
  });

  window.LehLenis = lenis;
  window.LehScroll = {
    lock() {
      lenis.stop();
    },
    unlock() {
      lenis.start();
    },
    to(target, immediate) {
      lenis.scrollTo(target, { immediate: Boolean(immediate) });
    },
  };
})();
