(() => {
  "use strict";

  const progress = document.querySelector(".reading-progress span");
  const backToTop = document.querySelector(".back-to-top");
  const menuToggle = document.querySelector(".menu-toggle");
  const headerNav = document.querySelector(".header-nav");
  const navLinks = [...document.querySelectorAll('.header-nav a[href^="#"]')];
  const sideLinks = [...document.querySelectorAll('.toc a[href^="#"]')];
  const sections = [...document.querySelectorAll("main section[id]")];
  const lightbox = document.querySelector("#poster-lightbox");
  const lightboxImage = lightbox?.querySelector("img");
  const lightboxClose = lightbox?.querySelector(".lightbox-close");

  const updateScrollState = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docHeight > 0 ? Math.min(1, scrollTop / docHeight) : 0;

    if (progress) {
      progress.style.width = `${ratio * 100}%`;
    }

    backToTop?.classList.toggle("visible", scrollTop > 720);
  };

  const setActiveSection = () => {
    const marker = Math.min(window.innerHeight * 0.24, 190);
    const activeSection =
      sections.find(
        (section) => section.getBoundingClientRect().top <= marker &&
          section.getBoundingClientRect().bottom > marker,
      ) ?? sections[0];
    const activeId = activeSection?.id ?? "";

    for (const link of [...navLinks, ...sideLinks]) {
      link.setAttribute(
        "aria-current",
        link.getAttribute("href") === `#${activeId}` ? "true" : "false",
      );
    }
  };

  let framePending = false;
  const onScroll = () => {
    if (framePending) return;
    framePending = true;
    window.requestAnimationFrame(() => {
      updateScrollState();
      setActiveSection();
      framePending = false;
    });
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  window.addEventListener("load", onScroll);

  menuToggle?.addEventListener("click", () => {
    const isOpen = headerNav?.classList.toggle("open") ?? false;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  headerNav?.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      headerNav.classList.remove("open");
      menuToggle?.setAttribute("aria-expanded", "false");
    }
  });

  document.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-copy]");
    if (!button) return;

    const targetId = button.getAttribute("data-copy");
    const target = targetId ? document.getElementById(targetId) : null;
    const text = target?.innerText ?? "";
    if (!text) return;

    const original = button.textContent;
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = "已复制";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(target);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      button.textContent = "请按 Ctrl+C";
    }

    window.setTimeout(() => {
      button.textContent = original;
    }, 1800);
  });

  document.querySelectorAll("[data-lightbox]").forEach((button) => {
    button.addEventListener("click", () => {
      if (!lightbox || !lightboxImage) return;
      const image = button.querySelector("img");
      if (!image) return;
      lightboxImage.src = button.dataset.lightbox || image.src;
      lightboxImage.alt = image.alt;
      lightbox.showModal();
    });
  });

  lightboxClose?.addEventListener("click", () => lightbox?.close());
  lightbox?.addEventListener("click", (event) => {
    if (event.target === lightbox) {
      lightbox.close();
    }
  });

  document.querySelectorAll('a[href^="http"]').forEach((anchor) => {
    if (!anchor.hasAttribute("target")) {
      anchor.setAttribute("target", "_blank");
      anchor.setAttribute("rel", "noopener noreferrer");
    }
  });
})();
