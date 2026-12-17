"use strict";
(() => {
  const config = window.TERRAINFORGE;
  const menu = document.querySelector(".menu-toggle");
  const nav = document.getElementById("site-nav");
  const closeMenu = () => { nav.classList.remove("open"); menu.setAttribute("aria-expanded", "false"); menu.setAttribute("aria-label", "Open navigation"); };
  menu.addEventListener("click", () => {
    const open = !nav.classList.contains("open");
    nav.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  });
  nav.addEventListener("click", (event) => { if (event.target.closest("a")) closeMenu(); });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape" && nav.classList.contains("open")) { closeMenu(); menu.focus(); } });
  Object.entries(config.resources).forEach(([key, url]) => {
    document.querySelectorAll(`[data-resource="${key}"]`).forEach(link => { link.hidden = !url; if (url) link.href = url; });
    document.querySelectorAll(`[data-pending="${key}"]`).forEach(label => { label.hidden = Boolean(url); });
  });

  const player = document.getElementById("hero-video");
  document.querySelectorAll("[data-video-start]").forEach(button => {
    button.addEventListener("click", () => {
      const seek = () => { player.currentTime = Number(button.dataset.videoStart); player.play().catch(() => {}); };
      if (player.readyState >= 1) seek();
      else { player.addEventListener("loadedmetadata", seek, { once: true }); player.load(); }
    });
  });

  // Avoid decoding two research videos simultaneously.
  const videos = [...document.querySelectorAll("video")];
  videos.forEach(current => current.addEventListener("play", () => videos.forEach(other => { if (other !== current) other.pause(); })));
  document.addEventListener("visibilitychange", () => { if (document.hidden) videos.forEach(item => item.pause()); });

  const copyButton = document.getElementById("copy-citation");
  copyButton.addEventListener("click", async () => {
    const citation = document.getElementById("bibtex").textContent;
    let copied = false;
    try { await navigator.clipboard.writeText(citation); copied = true; }
    catch {
      const area = document.createElement("textarea");
      area.value = citation; area.style.position = "fixed"; area.style.opacity = "0";
      document.body.append(area); area.select();
      try { copied = document.execCommand("copy"); } catch { copied = false; }
      area.remove(); copyButton.focus();
    }
    copyButton.querySelector("span").textContent = copied ? "Copied!" : "Select citation";
    document.getElementById("copy-status").textContent = copied ? "Citation copied to clipboard." : "Clipboard unavailable. Select and copy the citation below.";
    if (!copied) { const range = document.createRange(); range.selectNodeContents(document.getElementById("bibtex")); const selection = window.getSelection(); selection.removeAllRanges(); selection.addRange(range); }
    window.setTimeout(() => { copyButton.querySelector("span").textContent = "Copy"; }, 2500);
  });
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) nav.querySelectorAll("a").forEach(link => link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`)); });
    }, { rootMargin: "-12% 0px -65% 0px", threshold: 0 });
    ["demos", "abstract", "method", "results", "new-results", "citation"].forEach(id => observer.observe(document.getElementById(id)));
  }
})();
