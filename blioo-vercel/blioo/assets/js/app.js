// Blioo — Lyrify Music | JS (modular)

(() => {
  "use strict";

  const url = document.querySelector('link[rel="canonical"]')?.href || location.href;
  const shareText = "A trilha sonora do seu dia. 🎵 — Lyrify Music™";

  // Ano sempre atual
  document.getElementById("year").textContent = new Date().getFullYear();

  // Toast acessível
  const toast = document.getElementById("toast");
  const toastMsg = document.getElementById("toast-msg");
  let timer;
  const showToast = (msg) => {
    toastMsg.textContent = msg;
    toast.classList.add("show");
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove("show"), 2400);
  };

  const copyLink = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const input = document.createElement("textarea");
        input.value = url;
        input.setAttribute("readonly", "");
        input.style.position = "fixed";
        input.style.opacity = "0";
        document.body.appendChild(input);
        input.select();
        const copied = document.execCommand("copy");
        input.remove();
        if (!copied) throw new Error("execCommand copy failed");
      }
      showToast("Link copiado!");
    } catch {
      showToast("Não foi possível copiar o link");
    }
  };

  const track = (eventName, data) => {
    if (typeof window.va === "function") {
      window.va("event", { name: eventName, data });
    }
  };

  // ── Modal de compartilhamento ──
  const shareBtn = document.getElementById("share");
  const compactHeader = document.getElementById("compact-header");
  const compactShare = document.getElementById("share-compact");
  const topbar = document.querySelector(".topbar");
  const backdrop = document.getElementById("share-backdrop");
  const sheet = document.getElementById("share-sheet");
  const closeBtn = document.getElementById("share-close");
  const pageRoot = document.querySelector(".stack");
  const gridWrap = document.querySelector(".share-grid-wrap");
  const grid = document.querySelector(".share-grid");
  let lastFocused = null;

  const updateGridHint = () => {
    if (!gridWrap || !grid) return;
    const atEnd = grid.scrollLeft + grid.clientWidth >= grid.scrollWidth - 8;
    gridWrap.classList.toggle("at-end", atEnd);
  };

  const focusables = () =>
    Array.from(sheet.querySelectorAll('a[href], button:not([disabled])'));

  function syncCompact() {
    const y = window.scrollY || document.documentElement.scrollTop || 0;
    const scrolled = y > 24 && sheet.hidden;
    compactHeader.classList.toggle("visible", scrolled);
    compactHeader.toggleAttribute("inert", !scrolled);
    compactHeader.setAttribute("aria-hidden", scrolled ? "false" : "true");
    topbar.classList.toggle("is-hidden", scrolled);
  }

  const openShare = () => {
    lastFocused = document.activeElement;
    backdrop.hidden = false;
    sheet.hidden = false;
    document.body.style.overflow = "hidden";
    closeBtn.focus();
    pageRoot.inert = true;
    pageRoot.setAttribute("aria-hidden", "true");
    syncCompact();
    updateGridHint();
    track("share_open", {});
  };

  const closeShare = () => {
    if (sheet.contains(document.activeElement)) document.activeElement.blur();
    backdrop.hidden = true;
    sheet.hidden = true;
    document.body.style.overflow = "";
    pageRoot.removeAttribute("aria-hidden");
    pageRoot.inert = false;
    syncCompact();
    const target =
      lastFocused && lastFocused !== document.body && lastFocused.isConnected
        ? lastFocused
        : shareBtn;
    target.focus();
  };

  shareBtn.hidden = false; // só aparece com JS; página funciona 100% sem JS
  shareBtn.addEventListener("click", openShare);
  closeBtn.addEventListener("click", closeShare);
  backdrop.addEventListener("click", closeShare);
  compactShare.addEventListener("click", openShare);
  document.querySelectorAll('a[target="_blank"]').forEach((link) => {
    if (!link.hasAttribute("aria-describedby")) {
      link.setAttribute("aria-describedby", "external-hint");
    }
  });
  window.addEventListener("scroll", syncCompact, { passive: true });
  syncCompact();

  grid?.addEventListener("scroll", updateGridHint);

  document.addEventListener("keydown", (event) => {
    if (sheet.hidden) return;
    if (event.key === "Escape") {
      closeShare();
      return;
    }
    if (event.key !== "Tab") return;
    const items = focusables();
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  // URLs de compartilhamento (codificadas no clique)
  const enc = encodeURIComponent;
  const shareUrls = {
    x: `https://twitter.com/intent/tweet?url=${enc(url)}&text=${enc(shareText)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`,
    whatsapp: `https://api.whatsapp.com/send?text=${enc(`${shareText} ${url}`)}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`,
    telegram: `https://t.me/share/url?url=${enc(url)}&text=${enc(shareText)}`,
    email: `mailto:?subject=${enc("Lyrify Music™")}&body=${enc(`${shareText}\n${url}`)}`,
  };
  Object.entries(shareUrls).forEach(([key, href]) => {
    sheet.querySelector(`[data-share="${key}"]`)?.setAttribute("href", href);
  });

  sheet.querySelectorAll("[data-share]").forEach((target) => {
    target.addEventListener("click", (event) => {
      const name = target.getAttribute("data-share");
      track("share", { target: name });
      if (name === "copiar") {
        event.preventDefault();
        copyLink();
      } else if (name === "tiktok") {
        copyLink();
      } else if (name === "mais") {
        event.preventDefault();
        if (navigator.share) {
          navigator.share({ title: "Lyrify Music™", text: shareText, url }).catch((err) => {
            if (err?.name !== "AbortError") copyLink();
          });
        } else {
          copyLink();
        }
      }
    });
  });

  // Eventos de clique nos quatro links
  document.querySelectorAll(".profile-btn").forEach((link) => {
    link.addEventListener("click", () => {
      const href = link.getAttribute("href") || "";
      const target = href.includes("instagram.com")
        ? "instagram"
        : href.includes("play.google.com")
          ? "app"
          : href.includes("tiktok.com")
            ? "tiktok"
            : "youtube-music";
      track("link_click", { target });
    });
  });

  // ── PWA: registro, atualização e estado de rede ──
  const banner = document.getElementById("update-banner");
  const updateNow = document.getElementById("update-now");
  const updateDismiss = document.getElementById("update-dismiss");
  let waitingWorker = null;

  const showUpdate = (registration) => {
    if (!registration.waiting || !banner) return;
    waitingWorker = registration.waiting;
    banner.hidden = false;
  };

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker
      .register("/sw.js")
      .then((registration) => {
        showUpdate(registration);
        registration.addEventListener("updatefound", () => {
          const installing = registration.installing;
          if (!installing) return;
          installing.addEventListener("statechange", () => {
            if (installing.state === "installed" && navigator.serviceWorker.controller) {
              showUpdate(registration);
            }
          });
        });
        window.setInterval(() => registration.update().catch(() => {}), 60 * 60 * 1000);
      })
      .catch(() => {});
    navigator.serviceWorker.addEventListener("controllerchange", () => window.location.reload());
  }

  updateNow?.addEventListener("click", () => {
    waitingWorker?.postMessage({ type: "SKIP_WAITING" });
    if (banner) banner.hidden = true;
  });
  updateDismiss?.addEventListener("click", () => {
    if (banner) banner.hidden = true;
  });

  window.addEventListener("offline", () => showToast("Modo offline — página salva disponível"));
  window.addEventListener("online", () => showToast("Você está online novamente"));
})();
