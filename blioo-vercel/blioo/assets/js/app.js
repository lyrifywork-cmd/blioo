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

  const burstSparkles = (x, y, count = 12) => {
    if (reduceMotion() || !sparkleLayer) return;
    const rand = (min, max) => min + Math.random() * (max - min);
    for (let i = 0; i < count; i += 1) {
      const star = document.createElement("span");
      star.className = "sparkle";
      star.textContent = i % 3 === 0 ? "✦" : "✧";
      const angle = rand(0, Math.PI * 2);
      const distance = rand(60, 160);
      star.style.left = `${x}px`;
      star.style.top = `${y}px`;
      star.style.setProperty("--dx", `${(Math.cos(angle) * distance).toFixed(1)}px`);
      star.style.setProperty("--dy", `${(Math.sin(angle) * distance).toFixed(1)}px`);
      star.style.setProperty("--rot", `${rand(-180, 180).toFixed(1)}deg`);
      star.style.setProperty("--dur", `${rand(700, 1100).toFixed(0)}ms`);
      star.style.setProperty("--delay", `${rand(0, 120).toFixed(0)}ms`);
      star.addEventListener("animationend", () => star.remove(), { once: true });
      window.setTimeout(() => star.remove(), 1500);
      sparkleLayer.appendChild(star);
    }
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
      showToast("Link do Lyrify copiado!");
      burstSparkles(innerWidth / 2, innerHeight - 80, 10);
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
  const qrOverlay = document.getElementById("qr-overlay");
  const qrClose = document.getElementById("qr-close");
  const qrImage = document.getElementById("qr-image");
  const qrTitle = document.getElementById("qr-title");
  const qrCaption = document.getElementById("qr-caption");
  const qrPresent = document.getElementById("qr-present");
  const presentMode = document.getElementById("present-mode");
  const presentExit = document.getElementById("present-exit");
  const presentImage = document.getElementById("present-image");
  const presentCaption = document.getElementById("present-caption");
  const presentToggle = document.getElementById("present-toggle");
  const presentDots = Array.from(document.querySelectorAll(".present-dot"));
  const shareInstall = document.getElementById("share-install");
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

  const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const transitionDOM = (mutate) => {
    if (document.startViewTransition && !reduceMotion()) {
      document.startViewTransition(mutate);
    } else {
      mutate();
    }
  };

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
    transitionDOM(() => {
      backdrop.hidden = false;
      sheet.hidden = false;
      document.body.style.overflow = "hidden";
      Array.from(sheet.querySelectorAll(".share-action, .share-target")).forEach((el, i) => {
        el.setAttribute("tabindex", i === 0 ? "0" : "-1");
      });
      closeBtn.focus();
      pageRoot.inert = true;
      pageRoot.setAttribute("aria-hidden", "true");
      syncCompact();
      updateGridHint();
      track("share_open", {});
    });
  };

  const closeShare = () => {
    transitionDOM(() => {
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
    });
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

  if (matchMedia("(hover: hover)").matches) {
    const hoverTargets = document.querySelectorAll(
      ".profile-btn, .share, .share-action, .share-target, .pill, .share-close"
    );
    hoverTargets.forEach((btn) => {
      let frame = 0;
      let pending = null;
      btn.addEventListener(
        "pointermove",
        (event) => {
          const rect = btn.getBoundingClientRect();
          pending = {
            x: ((event.clientX - rect.left) / rect.width) * 100,
            y: ((event.clientY - rect.top) / rect.height) * 100,
          };
          if (frame) return;
          frame = requestAnimationFrame(() => {
            frame = 0;
            if (!pending) return;
            btn.style.setProperty("--mx", `${pending.x.toFixed(1)}%`);
            btn.style.setProperty("--my", `${pending.y.toFixed(1)}%`);
            pending = null;
          });
        },
        { passive: true }
      );
      btn.addEventListener("pointerleave", () => {
        btn.style.removeProperty("--mx");
        btn.style.removeProperty("--my");
      });
    });
  }

  grid?.addEventListener("scroll", updateGridHint);

  const cursorHalo = document.querySelector(".cursor-halo");
  if (
    cursorHalo &&
    matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !reduceMotion()
  ) {
    let haloFrame = 0;
    let haloPoint = null;
    document.addEventListener(
      "pointermove",
      (event) => {
        haloPoint = { x: event.clientX, y: event.clientY };
        if (haloFrame) return;
        haloFrame = requestAnimationFrame(() => {
          haloFrame = 0;
          if (!haloPoint) return;
          cursorHalo.style.setProperty("--hx", `${haloPoint.x}px`);
          cursorHalo.style.setProperty("--hy", `${haloPoint.y}px`);
          haloPoint = null;
        });
      },
      { passive: true }
    );
  }

  const qrData = {
    page: {
      src: "assets/images/qr-code.png",
      alt: "QR Code para blioo.vercel.app/@lyrify",
      title: "Compartilhe com QR",
      caption: "blioo.vercel.app/@lyrify",
    },
    app: {
      src: "assets/images/qr-app.png",
      alt: "QR Code do App Lyrify Music no Google Play",
      title: "QR do App",
      caption: "Baixe o App no Google Play",
    },
    instagram: {
      src: "assets/images/qr-instagram.png",
      alt: "QR Code do Instagram @lyrifyofc",
      title: "QR do Instagram",
      caption: "@lyrifyofc no Instagram",
    },
    youtube: {
      src: "assets/images/qr-youtube.png",
      alt: "QR Code das playlists no YouTube Music",
      title: "QR das playlists",
      caption: "Playlists no YouTube Music",
    },
    tiktok: {
      src: "assets/images/qr-tiktok.png",
      alt: "QR Code do TikTok @lyrifyofc",
      title: "QR do TikTok",
      caption: "@lyrifyofc no TikTok",
    },
  };

  let lastQrFocus = null;
  let currentQrKind = "page";
  const openQr = (kind = "page") => {
    const data = qrData[kind] || qrData.page;
    currentQrKind = qrData[kind] ? kind : "page";
    if (qrImage) {
      qrImage.src = data.src;
      qrImage.alt = data.alt;
    }
    if (qrTitle) qrTitle.textContent = data.title;
    if (qrCaption) qrCaption.textContent = data.caption;
    lastQrFocus = document.activeElement;
    transitionDOM(() => {
      qrOverlay.hidden = false;
      qrClose.focus();
      document.body.style.overflow = "hidden";
      track("share", { target: "qr", kind });
    });
  };
  document.querySelectorAll("[data-qr]").forEach((button) => {
    button.addEventListener("click", () => openQr(button.dataset.qr));
  });
  const closeQr = () => {
    transitionDOM(() => {
      qrOverlay.hidden = true;
      document.body.style.overflow = sheet.hidden ? "" : "hidden";
      if (lastQrFocus && typeof lastQrFocus.focus === "function") lastQrFocus.focus();
    });
  };
  qrClose.addEventListener("click", closeQr);
  qrOverlay.addEventListener("click", (event) => {
    if (event.target === qrOverlay) closeQr();
  });

  const presentOrder = ["app", "instagram", "youtube", "tiktok"];
  let presentIndex = 0;
  let presentTimer = null;
  let presentPaused = false;

  const setPresentKind = (kind) => {
    const data = qrData[kind] || qrData.page;
    if (presentImage) {
      presentImage.src = data.src;
      presentImage.alt = data.alt;
    }
    if (presentCaption) presentCaption.textContent = data.caption;
    presentDots.forEach((dot) => dot.classList.toggle("active", dot.dataset.dest === kind));
  };

  const stopPresentRotation = () => {
    if (presentTimer) clearInterval(presentTimer);
    presentTimer = null;
  };

  const startPresentRotation = () => {
    stopPresentRotation();
    if (reduceMotion() || presentPaused) return;
    presentTimer = window.setInterval(() => {
      presentIndex = (presentIndex + 1) % presentOrder.length;
      const kind = presentOrder[presentIndex];
      setPresentKind(kind);
      history.replaceState(null, "", `${location.pathname}?qr=1&dest=${kind}`);
    }, 8000);
  };

  const setPaused = (paused) => {
    presentPaused = paused;
    if (presentToggle) {
      presentToggle.textContent = paused ? "Retomar" : "Pausar";
      presentToggle.setAttribute("aria-label", paused ? "Retomar rotação" : "Pausar rotação");
    }
    if (paused) stopPresentRotation();
    else startPresentRotation();
  };

  const enterPresent = (kind = "page") => {
    if (presentOrder.includes(kind)) presentIndex = presentOrder.indexOf(kind);
    setPresentKind(kind);
    backdrop.hidden = true;
    sheet.hidden = true;
    qrOverlay.hidden = true;
    pageRoot.inert = false;
    pageRoot.removeAttribute("aria-hidden");
    document.body.classList.add("presenting");
    document.body.style.overflow = "hidden";
    presentMode.hidden = false;
    startPresentRotation();
    presentExit.focus();
    track("present_open", { kind });
  };

  const exitPresent = () => {
    stopPresentRotation();
    presentMode.hidden = true;
    document.body.classList.remove("presenting");
    document.body.style.overflow = "";
    history.replaceState(null, "", location.pathname);
    shareBtn.focus();
  };

  presentExit.addEventListener("click", exitPresent);
  presentToggle?.addEventListener("click", () => setPaused(!presentPaused));
  presentDots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const kind = dot.dataset.dest;
      presentIndex = presentOrder.indexOf(kind);
      setPresentKind(kind);
      history.replaceState(null, "", `${location.pathname}?qr=1&dest=${kind}`);
      setPaused(false);
    });
  });
  qrPresent?.addEventListener("click", () => {
    history.replaceState(null, "", `${location.pathname}?qr=1&dest=${currentQrKind}`);
    enterPresent(currentQrKind);
  });

  const presentParams = new URLSearchParams(location.search);
  if (presentParams.get("qr") === "1") {
    enterPresent(presentParams.get("dest") || "page");
  }

  document.addEventListener("keydown", (event) => {
    if (!presentMode.hidden) {
      if (event.key === "Escape") {
        exitPresent();
      } else if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        presentIndex =
          (presentIndex + (event.key === "ArrowRight" ? 1 : -1) + presentOrder.length) %
          presentOrder.length;
        const kind = presentOrder[presentIndex];
        setPresentKind(kind);
        history.replaceState(null, "", `${location.pathname}?qr=1&dest=${kind}`);
        startPresentRotation();
      } else if (event.key === " ") {
        event.preventDefault();
        setPaused(!presentPaused);
      }
      return;
    }
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const tag = event.target?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || event.target?.isContentEditable) return;
    if (sheet.hidden && qrOverlay.hidden) {
      const key = event.key.toLowerCase();
      const index = "1234".indexOf(key);
      const links = Array.from(document.querySelectorAll(".profile-btn"));
      if (index >= 0) {
        event.preventDefault();
        links[index]?.click();
        track("shortcut", { key });
        return;
      }
      if (key === "c") {
        event.preventDefault();
        copyLink();
        track("shortcut", { key });
        return;
      }
      if (key === "q") {
        event.preventDefault();
        openQr("page");
        track("shortcut", { key });
        return;
      }
    }
    if (!qrOverlay.hidden) {
      if (event.key === "Escape") closeQr();
      if (event.key === "Tab") {
        event.preventDefault();
        qrClose.focus();
      }
      return;
    }
    if (sheet.hidden) return;
    if (event.key === "Escape") {
      closeShare();
      return;
    }
    const destinations = Array.from(sheet.querySelectorAll(".share-action, .share-target"));
    if (["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(event.key)) {
      const index = destinations.indexOf(document.activeElement);
      if (index < 0) return;
      const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
      const next = (index + step + destinations.length) % destinations.length;
      event.preventDefault();
      destinations.forEach((el, i) => el.setAttribute("tabindex", i === next ? "0" : "-1"));
      destinations[next].focus();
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
      if (!["copiar", "qr", "mais"].includes(name)) {
        const label = target.querySelector("span:last-child")?.textContent?.trim();
        if (label) showToast(`Abrindo ${label}…`);
      }
      if (name === "copiar") {
        event.preventDefault();
        copyLink();
      } else if (name === "tiktok") {
        copyLink();
      } else if (name === "qr") {
        event.preventDefault();
        openQr();
      } else if (name === "mais") {
        event.preventDefault();
        if (navigator.share) {
          navigator.share({ title: "Lyrify Music™", text: shareText, url })
            .then(() => {
              showToast("Compartilhado!");
              burstSparkles(innerWidth / 2, innerHeight - 80, 12);
            })
            .catch((err) => {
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
  // ── Deep links inteligentes ──
  const appSchemes = {
    app: { android: "market://details?id=com.lyrify.music", ios: null },
    instagram: {
      android: "instagram://user?username=lyrifyofc",
      ios: "instagram://user?username=lyrifyofc",
    },
    youtube: { android: null, ios: null },
    whatsapp: {
      android: "whatsapp://send?phone=5589988077363",
      ios: "whatsapp://send?phone=5589988077363",
    },
    tiktok: {
      android: "tiktok://user?unique_id=lyrifyofc",
      ios: "tiktok://user?unique_id=lyrifyofc",
    },
  };
  const deepLinkFor = (kind, ua = navigator.userAgent) => {
    if (!/(Android|iPhone|iPad|iPod|Mobile)/i.test(ua)) return null;
    const entry = appSchemes[kind];
    if (!entry) return null;
    const ios = /iPad|iPhone|iPod/.test(ua);
    return ios ? entry.ios : entry.android;
  };

  document.querySelectorAll("[data-deep]").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
      ) return;
      const scheme = deepLinkFor(link.dataset.deep);
      if (!scheme) return;
      event.preventDefault();
      const web = link.href;
      let opened = false;
      const onHidden = () => { if (document.hidden) opened = true; };
      document.addEventListener("visibilitychange", onHidden, { once: true });
      try { window.location.href = scheme; } catch { /* esquema indisponível */ }
      window.setTimeout(() => {
        document.removeEventListener("visibilitychange", onHidden);
        if (!opened && !document.hidden) window.location.href = web;
      }, 900);
      track("deep_link", { target: link.dataset.deep });
    });
  });

  // ── Easter egg do ✦ ──
  const sparkTrigger = document.getElementById("spark-trigger");
  const sparkleLayer = document.getElementById("sparkle-layer");
  let lastSpark = 0;

  sparkTrigger?.addEventListener("click", () => {
    const now = Date.now();
    if (now - lastSpark < 700) return;
    lastSpark = now;
    track("easter_egg", {});
    try { navigator.vibrate?.(12); } catch { /* sem vibrate no navegador */ }

    if (reduceMotion()) {
      showToast("✦ para você!");
      return;
    }

    const rect = sparkTrigger.getBoundingClientRect();
    burstSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 16);
  });

  let waitingWorker = null;
  let deferredPrompt = null;

  const dismissed = () => {
    try { return localStorage.getItem("blioo-install-dismissed") === "1"; } catch { return false; }
  };
  const dismiss = () => {
    try { localStorage.setItem("blioo-install-dismissed", "1"); } catch { /* modo privado */ }
  };
  const wasInstalled = () => {
    try { return localStorage.getItem("blioo-installed") === "1"; } catch { return false; }
  };
  if (wasInstalled()) shareInstall.hidden = true;
  window.addEventListener("appinstalled", () => {
    try { localStorage.setItem("blioo-installed", "1"); } catch { /* modo privado */ }
    shareInstall.textContent = "App instalado";
    shareInstall.hidden = false;
    window.setTimeout(() => { shareInstall.hidden = true; }, 1800);
  });

  const isIOS =
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  if (isIOS && !dismissed()) {
    shareInstall.textContent = "Como instalar";
    shareInstall.hidden = false;
  }
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredPrompt = event;
    if (!dismissed()) shareInstall.hidden = false;
  });
  shareInstall.addEventListener("click", async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      deferredPrompt = null;
      if (choice?.outcome === "dismissed") dismiss();
    } else if (isIOS) {
      showToast("Toque em Compartilhar → Adicionar à Tela de Início");
      dismiss();
    }
    shareInstall.hidden = true;
  });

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
