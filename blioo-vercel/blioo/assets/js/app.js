// Blioo — Lyrify Music | JS (modular)

(() => {
  "use strict";

  const url = document.querySelector('link[rel="canonical"]')?.href || location.href;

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
    try { await navigator.clipboard.writeText(url); showToast("Link copiado!"); }
    catch { showToast("Não foi possível copiar o link"); }
  };

  // Compartilhar nativo (mobile) → copiar link (desktop)
  const shareBtn = document.getElementById("share");
  shareBtn.hidden = false; // só aparece com JS; página funciona 100% sem JS
  shareBtn.addEventListener("click", async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "Lyrify Music", text: "A trilha sonora do seu dia. 🎵 — Links oficiais:", url });
      } catch (err) {
        if (err?.name !== "AbortError") copyLink();
      }
    } else {
      copyLink();
    }
  });

  // Eventos de clique (cookieless). Requer Web Analytics habilitado no projeto.
  document.querySelectorAll(".profile-btn").forEach((link) => {
    link.addEventListener("click", () => {
      const href = link.getAttribute("href") || "";
      const target = href.includes("instagram.com")
        ? "instagram"
        : href.includes("play.google.com")
          ? "app"
          : "youtube-music";
      if (typeof window.va === "function") {
        window.va("event", { name: "link_click", data: { target } });
      }
    });
  });
})();
