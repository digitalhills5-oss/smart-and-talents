const nav = document.querySelector(".site-nav");
const menuButton = document.querySelector(".menu-toggle");

function setMenu(open) {
  nav.classList.toggle("is-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
}

menuButton.addEventListener("click", () => setMenu(menuButton.getAttribute("aria-expanded") !== "true"));
nav.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav.classList.contains("is-open")) {
    setMenu(false);
    menuButton.focus();
  }
});

const videoDialog = document.querySelector(".video-dialog");
const videoFrame = videoDialog.querySelector(".video-frame");
const videoLinks = videoDialog.querySelector(".video-links");
const videoCaption = videoDialog.querySelector(".video-caption");
const defaultVideoLinks = videoLinks.innerHTML;
const heroVideo = document.querySelector(".hero-video video");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let heroVisible = false;

function syncHeroVideo() {
  if (heroVisible && !reducedMotion.matches && !document.hidden && !videoDialog.open) {
    heroVideo.play().catch(() => {});
  } else {
    heroVideo.pause();
  }
}

const heroObserver = new IntersectionObserver(([entry]) => {
  heroVisible = entry.isIntersecting;
  syncHeroVideo();
}, { threshold: 0.15 });
heroObserver.observe(heroVideo);
reducedMotion.addEventListener("change", syncHeroVideo);
document.addEventListener("visibilitychange", syncHeroVideo);

document.querySelectorAll("[data-video]").forEach((button) => {
  const openVideo = () => {
    const isHero = button.dataset.video === "hero";
    const isExpo = button.dataset.video === "expo";
    if (isExpo) {
      if (button.querySelector("iframe")) return;
      const player = document.createElement("iframe");
      player.src = "https://rutube.ru/play/embed/d1185fc39072a831ee38079e46d7abee/";
      player.title = "Lifestyle Expo 2026";
      player.allow = "clipboard-write; autoplay";
      player.allowFullscreen = true;
      button.replaceChildren(player);
      button.classList.add("is-playing");
      button.setAttribute("aria-label", "Видео Lifestyle Expo 2026");
      return;
    }
    const player = document.createElement(isHero ? "video" : "iframe");
    if (isHero) {
      player.src = heroVideo.currentSrc || heroVideo.src;
      player.controls = true;
      player.playsInline = true;
      player.setAttribute("aria-label", "Видео первого экрана");
    } else {
      player.src = button.dataset.videoSrc || "https://player.vimeo.com/video/1052218687?h=ddcb2c1e61&autoplay=1&dnt=1";
      player.title = button.dataset.videoTitle || "Видеоприветствие Марины Егоровой";
      player.referrerPolicy = "strict-origin-when-cross-origin";
      player.allow = "autoplay; fullscreen; picture-in-picture";
      player.allowFullscreen = true;
    }
    if (isExpo) {
      const rutubeUrl = button.dataset.videoAltUrl;
      videoLinks.innerHTML = `<a href="${rutubeUrl}" target="_blank" rel="noopener">Смотреть видео на Rutube</a>`;
    } else {
      videoLinks.innerHTML = defaultVideoLinks;
    }
    videoLinks.hidden = videoCaption.hidden = isHero;
    videoDialog.setAttribute("aria-label", isHero ? "Видео первого экрана" : isExpo ? "Видео Lifestyle Expo" : "Видеоприветствие Марины Егоровой");
    videoFrame.append(player);
    videoDialog.showModal();
    syncHeroVideo();
    if (isHero && !reducedMotion.matches) player.play().catch(() => {});
  };
  button.addEventListener("click", openVideo);
  button.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    openVideo();
  });
});
videoDialog.addEventListener("close", () => {
  videoFrame.replaceChildren();
  videoLinks.innerHTML = defaultVideoLinks;
  syncHeroVideo();
});

const lifestyleDialog = document.querySelector(".lifestyle-dialog");
const lifestyleSlideImage = lifestyleDialog.querySelector(".lifestyle-slide-image");
const lifestyleSlideCaption = lifestyleDialog.querySelector(".lifestyle-slide-caption");
const lifestyleSlides = [...document.querySelectorAll("#lifestyle-expo .lifestyle-stack img, #lifestyle-expo .lifestyle-photo")]
  .map((image) => ({ src: image.src, alt: image.alt }));
let lifestyleSlideIndex = 0;

function renderLifestyleSlide() {
  const slide = lifestyleSlides[lifestyleSlideIndex];
  if (!slide) return;
  lifestyleSlideImage.src = slide.src;
  lifestyleSlideImage.alt = slide.alt;
  lifestyleSlideCaption.textContent = `${lifestyleSlideIndex + 1} / ${lifestyleSlides.length} — ${slide.alt}`;
}

function openLifestyleSlideshow(index) {
  lifestyleSlideIndex = index;
  renderLifestyleSlide();
  lifestyleDialog.showModal();
}

lifestyleSlides.forEach((slide, index) => {
  const image = document.querySelectorAll("#lifestyle-expo .lifestyle-stack img, #lifestyle-expo .lifestyle-photo")[index];
  image.tabIndex = 0;
  image.setAttribute("role", "button");
  image.addEventListener("click", () => openLifestyleSlideshow(index));
  image.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    openLifestyleSlideshow(index);
  });
});

lifestyleDialog.querySelector(".lifestyle-slide-prev").addEventListener("click", () => {
  lifestyleSlideIndex = (lifestyleSlideIndex - 1 + lifestyleSlides.length) % lifestyleSlides.length;
  renderLifestyleSlide();
});
lifestyleDialog.querySelector(".lifestyle-slide-next").addEventListener("click", () => {
  lifestyleSlideIndex = (lifestyleSlideIndex + 1) % lifestyleSlides.length;
  renderLifestyleSlide();
});
lifestyleDialog.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") lifestyleDialog.querySelector(".lifestyle-slide-prev").click();
  if (event.key === "ArrowRight") lifestyleDialog.querySelector(".lifestyle-slide-next").click();
});
lifestyleDialog.querySelector("[data-slideshow-close]").addEventListener("click", () => lifestyleDialog.close());

const header = document.querySelector(".site-header");
const whySection = document.querySelector("#why");
let accentFrame = 0;

function queueHeaderUpdate() {
  if (accentFrame) return;
  accentFrame = requestAnimationFrame(() => {
    accentFrame = 0;
    const stickyEdge = header.getBoundingClientRect().bottom;
    header.classList.toggle("is-accent", whySection.getBoundingClientRect().top <= stickyEdge + 1);
  });
}

window.addEventListener("scroll", queueHeaderUpdate, { passive: true });
window.addEventListener("resize", queueHeaderUpdate);
window.addEventListener("pageshow", queueHeaderUpdate);
queueHeaderUpdate();

const revealGroups = new Map();
const revealObserver = new IntersectionObserver((entries, observer) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    for (const node of revealGroups.get(entry.target) ?? []) node.classList.add("is-visible");
    revealGroups.delete(entry.target);
    observer.unobserve(entry.target);
  }
}, { rootMargin: "0px 0px -6% 0px", threshold: 0.08 });

function observeReveal(target, nodes = [target]) {
  nodes.forEach((node) => { node.dataset.reveal = ""; });
  revealGroups.set(target, nodes);
  revealObserver.observe(target);
}

document.querySelectorAll("main h2, .service, .why-intro, .about-copy p, .privacy li").forEach((node) => {
  if (node.closest("#why")) return;
  if (node.getBoundingClientRect().top < window.innerHeight * 0.92) return;
  observeReveal(node);
});

document.querySelectorAll(".about-link").forEach((node) => observeReveal(node));

const roles = document.querySelector(".roles ul");
observeReveal(roles, [...roles.children]);

const lifestyleGrid = document.querySelector("#lifestyle-expo .lifestyle-grid");
if (lifestyleGrid) observeReveal(lifestyleGrid, [...lifestyleGrid.children]);
const guidesOffer = document.querySelector(".guides-offer");
if (guidesOffer) observeReveal(guidesOffer, [...guidesOffer.children]);
const guideMockups = document.querySelector(".guides-offer-cards");
if (guideMockups) observeReveal(guideMockups, [...guideMockups.children]);
const bookingBanner = document.querySelector(".booking-banner");
if (bookingBanner) observeReveal(bookingBanner);

const consultationDialog = document.querySelector("#consultation-dialog");
const consultationForm = consultationDialog.querySelector(".lead-form");
const consultationTitle = consultationDialog.querySelector("#consultation-title");
const defaultConsultationRequest = consultationForm.dataset.lead;
const defaultConsultationTitle = consultationTitle.textContent;

document.querySelectorAll("[data-consultation]").forEach((button) => {
  button.addEventListener("click", () => {
    if (nav.contains(button)) {
      setMenu(false);
      menuButton.focus();
    }
    consultationForm.dataset.lead = button.dataset.request || defaultConsultationRequest;
    consultationTitle.textContent = button.dataset.dialogTitle || defaultConsultationTitle;
    consultationDialog.showModal();
  });
});

document.querySelectorAll("dialog").forEach((dialog) => {
  dialog.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
      dialog.close();
    }
  });
});

const contactForm = document.querySelector("#contact-form");
const leadDialog = document.querySelector(".lead-dialog");
const leadMail = leadDialog.querySelector(".lead-mail");
const defaultRequest = contactForm.dataset.lead;

document.querySelectorAll('a[href="#contact"]').forEach((link) => {
  link.addEventListener("click", () => {
    contactForm.dataset.lead = link.dataset.request || defaultRequest;
  });
});

document.querySelectorAll(".lead-form").forEach((form) => {
  const phone = form.elements.phone;
  phone.addEventListener("input", () => phone.setCustomValidity(""));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const phoneValue = String(data.get("phone")).trim();
    if (phoneValue.replace(/\D/g, "").length < 7) {
      phone.setCustomValidity("Укажите номер телефона.");
      phone.reportValidity();
      return;
    }
    const name = data.get("name")?.trim();
    const email = data.get("email")?.trim();
    const subject = form.dataset.lead;
    const lines = [
      subject,
      "",
      name && ("Имя: " + name),
      "Телефон: " + phoneValue,
      email && ("Почта: " + email)
    ].filter((line) => line !== undefined && line !== null);
    leadMail.href = "mailto:marketing@smart-and-talented.ru?subject=" +
      encodeURIComponent(subject) + "&body=" + encodeURIComponent(lines.join("\n"));
    leadDialog.showModal();
  });
});

const deckDialog = document.querySelector("#deck-dialog");
const deckForm = deckDialog.querySelector(".lead-form");

document.querySelectorAll("[data-deck-dialog]").forEach((button) => {
  button.addEventListener("click", () => deckDialog.showModal());
});

deckForm.addEventListener("submit", () => {
  if (deckForm.elements.phone.validity.valid) deckDialog.close();
});

const tabs = document.querySelector(".case-tabs");
const panel = document.querySelector("#case-panel");
const previous = document.querySelector("[data-case-prev]");
const next = document.querySelector("[data-case-next]");
const caseCount = document.querySelector(".case-count");
const categories = [...new Set(caseStudies.map(({ category }) => category))];
const casesByCategory = categories.map((category) => caseStudies.filter((item) => item.category === category));
const metricLabels = ["Отсмотрено кандидатов", "Проведено первичных собеседований", "Предоставлено кандидатов"];
let currentCategory = 0;
let currentCase = 0;

function element(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value !== undefined) node.textContent = value;
  return node;
}

function renderCase() {
  const available = casesByCategory[currentCategory];
  const item = available[currentCase];
  const content = element("div", "case-content");
  if (item.image) {
    const photo = element("img", "case-photo");
    photo.src = item.image;
    photo.alt = "";
    content.append(photo);
  }
  const copy = element("div", "case-copy");
  const headline = element("div", "case-topline");
  headline.append(
    element("h3", null, item.title),
    element("span", "case-pill", "Закрыли вакансию за " + item.duration)
  );
  copy.append(headline, element("p", null, item.description));
  if (item.tasks) {
    const tasks = element("ul");
    tasks.append(...item.tasks.map((task) => element("li", null, task)));
    copy.append(element("span", "case-pill case-pill--soft", "Ключевые задачи"), tasks);
  }
  content.append(copy);

  const details = element("div", "case-details");
  const terms = element("div", "case-group");
  terms.append(
    element("span", "case-pill", "Условия"),
    element("span", null, item.format),
    element("strong", null, item.salary)
  );
  const funnel = element("div", "case-group case-group--funnel");
  funnel.append(element("span", "case-pill", "Воронка найма"));
  item.funnel.forEach((number, index) => {
    const metric = element("span", "case-metric");
    metric.append(element("b", null, number), element("span", null, metricLabels[index]));
    funnel.append(metric);
  });
  details.append(terms, funnel);
  panel.setAttribute("aria-labelledby", "category-" + currentCategory);
  panel.replaceChildren(content, details);
  caseCount.textContent = "Кейс " + (currentCase + 1) + " из " + available.length;
  previous.disabled = next.disabled = available.length === 1;
}

function selectCategory(index) {
  currentCategory = index;
  currentCase = 0;
  [...tabs.children].forEach((button, buttonIndex) => {
    const selected = buttonIndex === index;
    button.setAttribute("aria-selected", String(selected));
    button.tabIndex = selected ? 0 : -1;
  });
  renderCase();
}

categories.forEach((category, index) => {
  const button = element("button", "case-tab", category);
  button.type = "button";
  button.id = "category-" + index;
  button.setAttribute("role", "tab");
  button.setAttribute("aria-controls", panel.id);
  button.addEventListener("click", () => selectCategory(index));
  tabs.append(button);
});

tabs.addEventListener("keydown", (event) => {
  const offset = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  let index;
  if (offset) index = (currentCategory + offset + categories.length) % categories.length;
  else if (event.key === "Home") index = 0;
  else if (event.key === "End") index = categories.length - 1;
  else return;
  event.preventDefault();
  selectCategory(index);
  tabs.children[index].focus();
});

function moveCase(offset) {
  const count = casesByCategory[currentCategory].length;
  if (count < 2) return;
  currentCase = (currentCase + offset + count) % count;
  renderCase();
}

panel.addEventListener("keydown", (event) => {
  const offset = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  if (!offset || event.target !== panel) return;
  event.preventDefault();
  moveCase(offset);
});

let swipeStart;
panel.addEventListener("pointerdown", (event) => {
  if (event.pointerType !== "touch" || !event.isPrimary) return;
  swipeStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
});
panel.addEventListener("pointercancel", (event) => {
  if (event.pointerId === swipeStart?.id) swipeStart = undefined;
});
panel.addEventListener("pointerup", (event) => {
  if (event.pointerId !== swipeStart?.id) return;
  const dx = event.clientX - swipeStart.x;
  const dy = event.clientY - swipeStart.y;
  swipeStart = undefined;
  if (Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy) * 1.3) {
    moveCase(dx < 0 ? 1 : -1);
  }
});

previous.addEventListener("click", () => moveCase(-1));
next.addEventListener("click", () => moveCase(1));
selectCategory(0);

const rolesTrack = document.querySelector(".roles-track");
const rolesPrevious = document.querySelector("[data-roles-prev]");
const rolesNext = document.querySelector("[data-roles-next]");

function rolesStep() {
  const card = rolesTrack.firstElementChild;
  if (!card) return 0;
  const styles = getComputedStyle(rolesTrack);
  const gap = parseFloat(styles.columnGap || styles.gap) || 0;
  return card.getBoundingClientRect().width + gap;
}

function syncRolesArrows() {
  const max = rolesTrack.scrollWidth - rolesTrack.clientWidth;
  rolesPrevious.disabled = rolesTrack.scrollLeft < 4;
  rolesNext.disabled = rolesTrack.scrollLeft > max - 4;
}

function scrollRoles(direction) {
  rolesTrack.scrollBy({ left: direction * rolesStep(), behavior: "smooth" });
}

rolesPrevious.addEventListener("click", () => scrollRoles(-1));
rolesNext.addEventListener("click", () => scrollRoles(1));
rolesTrack.addEventListener("scroll", syncRolesArrows, { passive: true });
rolesTrack.addEventListener("keydown", (event) => {
  const offset = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  if (!offset) return;
  event.preventDefault();
  scrollRoles(offset);
});
window.addEventListener("resize", syncRolesArrows);
syncRolesArrows();
