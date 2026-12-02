"use strict";

const motion = matchMedia("(prefers-reduced-motion: reduce)");
const mobile = matchMedia("(max-width: 900px)");
const header = document.querySelector(".site-header");
const navigation = document.querySelector("#navigation");
const navLinks = [...navigation.querySelectorAll("a")];
const sections = navLinks.map(link => document.querySelector(link.hash));
const menu = document.querySelector(".menu");
const hero = sections[0];
const projects = [...document.querySelectorAll(".project")];

let activeLink;
function updateNavigation() {
  const scrolled = scrollY > 20;
  header.classList.toggle("scrolled", scrolled);
  if (scrolled) document.body.classList.add("scrolled-page");

  const line = Math.max(header.offsetHeight + 22, innerHeight * .26);
  const atBottom = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
  const section = atBottom ? sections.at(-1) : sections.findLast(item => item.getBoundingClientRect().top <= line);
  const next = navLinks.find(link => link.hash === `#${section?.id || "home"}`);
  if (next !== activeLink) {
    activeLink?.removeAttribute("aria-current");
    next.setAttribute("aria-current", "location");
    activeLink = next;
  }
  navigation.style.setProperty("--active-left", `${next.offsetLeft}px`);
  navigation.style.setProperty("--active-width", `${next.offsetWidth}px`);
}

let updatingNav = false;
function queueNavigation() {
  if (updatingNav) return;
  updatingNav = true;
  requestAnimationFrame(() => {
    updatingNav = false;
    updateNavigation();
  });
}

function setMenu(open, returnFocus = false) {
  menu.setAttribute("aria-expanded", String(open));
  if (returnFocus) menu.focus({ preventScroll: true });
  navigation.inert = mobile.matches && !open;
}

function syncMenu() {
  menu.hidden = !mobile.matches;
  setMenu(false);
  queueNavigation();
}

menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
navigation.addEventListener("click", event => {
  if (!mobile.matches || !event.target.closest("a")) return;
  setMenu(false);
  requestAnimationFrame(() => menu.focus({ preventScroll: true }));
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") setMenu(false, true);
});
mobile.addEventListener("change", syncMenu);
window.addEventListener("scroll", queueNavigation, { passive: true });
window.addEventListener("resize", queueNavigation);
window.addEventListener("load", queueNavigation);
syncMenu();
updateNavigation();

const filterGroup = document.querySelector(".filters");
const filterButtons = [...filterGroup.querySelectorAll("button")];
const filterStatus = document.querySelector("#filter-status");
function filterProjects(category) {
  let shown = 0;
  filterButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.filter === category)));
  projects.forEach(project => {
    const show = category === "all" || project.dataset.category === category;
    const entering = show && project.hidden;
    project.hidden = !show;
    if (entering && !motion.matches) {
      project.animate([{ opacity: .55 }, { opacity: 1 }], { duration: 150, easing: "ease-out" });
    }
    if (show) shown++;
  });
  filterStatus.textContent = `${shown} ${shown === 1 ? "project" : "projects"} shown.`;
  queueNavigation();
}
filterGroup.hidden = false;
filterGroup.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (button) filterProjects(button.dataset.filter);
});

function handleHash() {
  const project = projects.find(item => `#${item.id}` === location.hash);
  if (project?.hidden) {
    filterProjects("all");
    project.scrollIntoView();
  }
  queueNavigation();
}
document.addEventListener("click", event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const target = projects.find(item => `#${item.id}` === link.hash);
  if (target?.hidden) filterProjects("all");
});
window.addEventListener("hashchange", handleHash);
handleHash();

const typed = document.querySelector("#typed");
const caret = document.querySelector(".caret");
const toolNames = ["Excel", "SQL", "Power BI", "Python", "Data Validation", "Reporting"];
let wordIndex = 0;
let character = toolNames[0].length;
let deleting = true;
let heroVisible = true;
let typingTimer;
let delay = 1200;
function typeStep() {
  const word = toolNames[wordIndex];
  character += deleting ? -1 : 1;
  typed.textContent = word.slice(0, character);
  if (!character) {
    wordIndex = (wordIndex + 1) % toolNames.length;
    deleting = false;
    delay = 180;
  } else if (!deleting && character === word.length) {
    deleting = true;
    delay = 1200;
  } else {
    delay = deleting ? 32 : 65;
  }
  typingTimer = setTimeout(typeStep, delay);
}
function syncTyping() {
  clearTimeout(typingTimer);
  const animated = !motion.matches;
  const running = animated && heroVisible && !document.hidden;
  caret.hidden = !animated;
  hero.classList.toggle("typing-active", animated);
  hero.classList.toggle("typing-paused", !running);
  typed.textContent = animated ? toolNames[wordIndex].slice(0, character) : document.querySelector("#tool-list").textContent;
  if (running) typingTimer = setTimeout(typeStep, delay);
}
document.addEventListener("visibilitychange", syncTyping);
motion.addEventListener("change", syncTyping);
syncTyping();

const countElements = [...document.querySelectorAll("[data-count]")];
function finalValue(element) {
  if (element.dataset.count === "projects") return projects.length;
  if (element.dataset.count === "internships") return document.querySelectorAll("[data-internship]").length;
  return Number(element.dataset.count);
}
countElements.forEach(element => { element.textContent = finalValue(element); });

if ("IntersectionObserver" in window) {
  const heroObserver = new IntersectionObserver(([entry]) => {
    heroVisible = entry.isIntersecting;
    syncTyping();
  });
  heroObserver.observe(hero);

  const revealObserver = new IntersectionObserver(entries => {
    let stagger = 0;
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      revealObserver.unobserve(entry.target);
      if (motion.matches) return;
      entry.target.animate([{ opacity: .55, translate: "0 9px" }, { opacity: 1, translate: "0 0" }], {
        duration: 350, delay: Math.min(stagger++ * 45, 135), easing: "ease-out", fill: "backwards"
      });
    });
  }, { threshold: .12 });
  document.querySelectorAll(".reveal").forEach(element => revealObserver.observe(element));

  const countObserver = new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      countObserver.unobserve(target);
      const value = finalValue(target);
      if (motion.matches) return;
      const decimalPlaces = Number.isInteger(value) ? 0 : 1;
      const start = performance.now();
      const readable = document.createElement("span");
      readable.className = "sr-only";
      readable.textContent = target.textContent;
      const animated = document.createElement("span");
      animated.setAttribute("aria-hidden", "true");
      target.replaceChildren(readable, animated);
      function frame(now) {
        const progress = motion.matches ? 1 : Math.min((now - start) / 530, 1);
        animated.textContent = (value * (1 - (1 - progress) ** 3)).toFixed(decimalPlaces);
        if (progress < 1) requestAnimationFrame(frame);
        else target.textContent = value;
      }
      requestAnimationFrame(frame);
    });
  }, { threshold: .5 });
  countElements.forEach(element => countObserver.observe(element));
}

const gallery = document.querySelector("#gallery");
const galleryTitle = document.querySelector("#gallery-title");
const galleryShot = document.querySelector("#gallery-shot");
const galleryCaption = document.querySelector("#gallery-caption");
const galleryCount = document.querySelector("#gallery-count");
const galleryClose = document.querySelector("#gallery-close");
const galleryPrevious = document.querySelector("#gallery-prev");
const galleryNext = document.querySelector("#gallery-next");
const galleryImage = document.querySelector(".gallery-image");
let screenshots = [];
let screenshotIndex = 0;
let galleryTrigger;

function showScreenshot() {
  const shot = screenshots[screenshotIndex];
  galleryShot.alt = shot.dataset.alt;
  galleryShot.src = shot.href;
  galleryCaption.textContent = shot.dataset.caption;
  galleryCount.textContent = screenshots.length > 1 ? `Image ${screenshotIndex + 1} of ${screenshots.length}` : "";
  galleryPrevious.hidden = galleryNext.hidden = screenshots.length < 2;
  galleryImage.scrollTop = 0;
  if (!motion.matches) galleryShot.animate([{ opacity: .65 }, { opacity: 1 }], { duration: 160 });
}

function stepScreenshot(change) {
  if (screenshots.length < 2) return;
  screenshotIndex = (screenshotIndex + change + screenshots.length) % screenshots.length;
  showScreenshot();
}

document.querySelector(".project-list").addEventListener("click", event => {
  const trigger = event.target.closest("[data-screenshot], [data-open-preview]");
  if (!trigger || typeof gallery.showModal !== "function" || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const project = trigger.closest(".project");
  screenshots = [...project.querySelectorAll("[data-screenshot]")];
  screenshotIndex = trigger.hasAttribute("data-open-preview") ? 0 : screenshots.indexOf(trigger);
  event.preventDefault();
  galleryTrigger = trigger;
  galleryTitle.textContent = project.querySelector("h3").textContent;
  showScreenshot();
  gallery.showModal();
  galleryClose.focus();
});

galleryImage.tabIndex = 0;
galleryImage.setAttribute("role", "region");
galleryImage.setAttribute("aria-label", "Screenshot image");
galleryClose.addEventListener("click", () => gallery.close());
galleryPrevious.addEventListener("click", () => stepScreenshot(-1));
galleryNext.addEventListener("click", () => stepScreenshot(1));
gallery.addEventListener("click", event => {
  if (event.target !== gallery) return;
  const { left, right, top, bottom } = gallery.getBoundingClientRect();
  if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) gallery.close();
});
gallery.addEventListener("keydown", event => {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    stepScreenshot(event.key === "ArrowRight" ? 1 : -1);
  }
  if (event.key === "Tab") {
    const end = galleryNext.hidden ? galleryImage : galleryNext;
    if (event.shiftKey && document.activeElement === galleryClose) {
      event.preventDefault();
      end.focus();
    } else if (!event.shiftKey && document.activeElement === end) {
      event.preventDefault();
      galleryClose.focus();
    }
  }
});
gallery.addEventListener("close", () => {
  const focus = document.activeElement;
  if (focus === document.body || gallery.contains(focus)) galleryTrigger?.focus({ preventScroll: true });
});

const copyButton = document.querySelector("#copy-email");
const copyStatus = document.querySelector("#copy-status");
const email = document.querySelector("#email");
let copyTimer;
copyButton.hidden = false;
copyButton.addEventListener("click", async () => {
  clearTimeout(copyTimer);
  copyStatus.textContent = "";
  try {
    await navigator.clipboard.writeText(email.textContent.trim());
    copyButton.textContent = "Copied";
    copyStatus.textContent = "Email address copied.";
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(email);
    selection.removeAllRanges();
    selection.addRange(range);
    copyButton.textContent = "Email selected";
    copyStatus.textContent = "Email selected. Use your device’s copy command.";
  }
  copyTimer = setTimeout(() => { copyButton.textContent = "Copy email"; }, 1500);
});
