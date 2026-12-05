/* =========================================================
   NOVA STUDIO — interactions
   ========================================================= */
(function () {
  "use strict";

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const WA_PHONE = "79631706904";

  /* ---------- WhatsApp links with ready-made message ---------- */
  $$("[data-wa]").forEach((link) => {
    const message = link.getAttribute("data-wa");
    if (message) {
      link.href = `https://wa.me/${WA_PHONE}?text=${encodeURIComponent(message)}`;
    }
  });

  /* ---------- Header, progress bar ---------- */
  const header = $("#header");
  const progress = $("#scrollProgress");

  function onScroll() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    if (header) header.classList.toggle("is-scrolled", scrollTop > 24);
    if (progress) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(scrollTop / docHeight, 1) : 0;
      progress.style.transform = `scaleX(${ratio})`;
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  const burger = $("#burger");
  const mobileMenu = $("#mobileMenu");

  function setMenu(open) {
    if (!burger || !mobileMenu) return;
    mobileMenu.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    mobileMenu.setAttribute("aria-hidden", String(!open));
  }

  if (burger) {
    burger.addEventListener("click", () => {
      setMenu(!mobileMenu.classList.contains("is-open"));
    });
  }

  $$("a", mobileMenu || document.createElement("div")).forEach((link) => {
    link.addEventListener("click", () => setMenu(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenu(false);
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 980) setMenu(false);
  });

  /* ---------- Reveal on scroll ---------- */
  const revealItems = $$(".reveal");

  if (!reduceMotion && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  /* ---------- 3D tilt on hero mockup ---------- */
  const tiltZone = $("[data-tilt]");
  const tiltCard = $("#heroBrowser");

  if (tiltZone && tiltCard && !reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    let frame = null;

    tiltZone.addEventListener("pointermove", (event) => {
      const rect = tiltZone.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;

      if (frame) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const ry = (px - 0.5) * 10;
        const rx = (0.5 - py) * 8;
        tiltCard.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
        tiltCard.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
      });
    });

    tiltZone.addEventListener("pointerleave", () => {
      if (frame) cancelAnimationFrame(frame);
      tiltCard.style.setProperty("--ry", "0deg");
      tiltCard.style.setProperty("--rx", "0deg");
    });
  }

  /* ---------- Portfolio filters ---------- */
  const filterButtons = $$(".filter");
  const workCards = $$(".work-card[data-category]");

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.getAttribute("data-filter");

      filterButtons.forEach((item) => {
        item.classList.toggle("is-active", item === button);
        item.setAttribute("aria-pressed", String(item === button));
      });

      workCards.forEach((card) => {
        const show = filter === "all" || card.getAttribute("data-category") === filter;
        card.classList.toggle("is-hidden", !show);
        if (show) card.classList.add("is-visible");
      });
    });
  });

  /* ---------- Lightbox ---------- */
  const lightbox = $("#lightbox");
  const lightboxImage = $("#lightboxImage");
  const lightboxCat = $("#lightboxCat");
  const lightboxTitle = $("#lightboxTitle");
  const lightboxDesc = $("#lightboxDesc");
  const lightboxTags = $("#lightboxTags");
  const lightboxCta = $("#lightboxCta");
  let lastFocused = null;

  function openLightbox(card) {
    if (!lightbox) return;
    lastFocused = document.activeElement;

    const title = card.getAttribute("data-title") || "";
    const category = card.getAttribute("data-cat") || "";
    const description = card.getAttribute("data-desc") || "";
    const tags = (card.getAttribute("data-tags") || "").split("|").filter(Boolean);
    const image = card.getAttribute("data-image") || "";

    if (lightboxImage) {
      lightboxImage.src = image;
      lightboxImage.alt = `Пример сайта ${title}`;
    }
    if (lightboxCat) lightboxCat.textContent = category;
    if (lightboxTitle) lightboxTitle.textContent = title;
    if (lightboxDesc) lightboxDesc.textContent = description;
    if (lightboxTags) {
      lightboxTags.innerHTML = "";
      tags.forEach((tag) => {
        const span = document.createElement("span");
        span.textContent = tag;
        lightboxTags.appendChild(span);
      });
    }
    if (lightboxCta) {
      const message = `Здравствуйте! Хочу сайт в похожем стиле — проект ${title}. Подскажите, пожалуйста, стоимость и сроки.`;
      lightboxCta.href = `https://wa.me/${WA_PHONE}?text=${encodeURIComponent(message)}`;
    }

    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");

    const closeButton = $(".lightbox-close", lightbox);
    if (closeButton) closeButton.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
    if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
  }

  $$(".work-open").forEach((button) => {
    button.addEventListener("click", () => {
      const card = button.closest(".work-card");
      if (card) openLightbox(card);
    });
  });

  if (lightbox) {
    $$("[data-close]", lightbox).forEach((element) => {
      element.addEventListener("click", closeLightbox);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && lightbox.classList.contains("is-open")) {
        closeLightbox();
      }
    });

    // Keep keyboard focus inside the dialog while it is open.
    lightbox.addEventListener("keydown", (event) => {
      if (event.key !== "Tab") return;
      const focusable = $$('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])', lightbox)
        .filter((element) => element.offsetParent !== null);
      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  /* ---------- Floating WhatsApp: hide near the contact form ---------- */
  const floatWa = $(".float-wa");
  const contactSection = $("#contact");

  if (floatWa && contactSection && "IntersectionObserver" in window) {
    const contactObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          floatWa.classList.toggle("is-hidden", entry.isIntersecting);
        });
      },
      { threshold: 0, rootMargin: "0px 0px -45% 0px" }
    );

    contactObserver.observe(contactSection);
  }

  /* ---------- FAQ accordion ---------- */
  const faqItems = $$(".faq-item");

  faqItems.forEach((item) => {
    item.addEventListener("toggle", () => {
      if (!item.open) return;
      faqItems.forEach((other) => {
        if (other !== item) other.open = false;
      });
    });
  });

  /* ---------- Lead form → WhatsApp ---------- */
  const form = $("#leadForm");
  const formStatus = $("#formStatus");

  function setFormStatus(text, isError) {
    if (!formStatus) return;
    formStatus.textContent = text;
    formStatus.classList.toggle("is-error", Boolean(isError));
  }

  if (form) {
    const nameInput = $("#name");
    const contactInput = $("#leadContact");
    const formatSelect = $("#format");
    const messageInput = $("#message");

    [nameInput, contactInput, messageInput].forEach((input) => {
      if (!input) return;
      input.addEventListener("input", () => {
        const field = input.closest(".field");
        if (field) field.classList.remove("has-error");
        setFormStatus("", false);
      });
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const name = nameInput ? nameInput.value.trim() : "";
      const contact = contactInput ? contactInput.value.trim() : "";
      const format = formatSelect ? formatSelect.value : "";
      const comment = messageInput ? messageInput.value.trim() : "";

      let firstInvalid = null;

      [
        [nameInput, name],
        [contactInput, contact]
      ].forEach(([input, value]) => {
        if (!input) return;
        const field = input.closest(".field");
        const invalid = value.length === 0;
        if (field) field.classList.toggle("has-error", invalid);
        if (invalid && !firstInvalid) firstInvalid = input;
      });

      if (firstInvalid) {
        setFormStatus("Пожалуйста, заполните имя и контакт для связи.", true);
        firstInvalid.focus();
        return;
      }

      const lines = [
        `Здравствуйте! Меня зовут ${name}.`,
        "",
        "Хочу обсудить создание сайта.",
        `Формат: ${format}.`,
        `Контакт для связи: ${contact}.`
      ];

      if (comment) {
        lines.push(`Комментарий: ${comment}`);
      }

      lines.push("", "Сообщение отправлено с сайта NOVA STUDIO.");

      const url = `https://wa.me/${WA_PHONE}?text=${encodeURIComponent(lines.join("\n"))}`;
      setFormStatus("Открываю WhatsApp с готовым сообщением…", false);

      const popup = window.open(url, "_blank");
      if (popup) {
        popup.opener = null;
      } else {
        window.location.href = url;
      }

      window.setTimeout(() => {
        setFormStatus("Если WhatsApp не открылся, напишите мне: +7 963 170 69 04", false);
      }, 2600);
    });
  }
})();
