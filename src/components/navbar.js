import "../styles/navbar.css";
import { getUser } from "../dashboard/store.js";
import { buildUserItems } from "./nav-user.js";

// Edit these arrays to change the navbar on every page.
const HOME_LINKS = [
  { label: "Home", href: "#home" },
  { label: "Pricing", href: "#pricing" },
  { label: "Features", href: "#features" },
  { label: "About us", href: "#about" },
  { label: "Log in", href: "/login.html" },
];
const PAGE_LINKS = [
  { label: "Home", href: "/" },
  { label: "Pricing", href: "/pricing.html" },
  { label: "Features", href: "/resources.html" },
  { label: "About us", href: "/about.html" },
  { label: "Log in", href: "/login.html" },
];
export const NAV_CTA = { label: "Get Started", href: "/signup.html" };

// Logo file: public/images/logo.svg
const LOGO_SRC = "/images/logo.svg";

function isCurrent(href) {
  if (href.includes("#")) return false; // anchors are never the "current page"
  const path = location.pathname;
  if (href === "/") return path === "/" || path === "/index.html";
  return path === href;
}

function makeLink({ label, href }, className) {
  const li = document.createElement("li");
  const a = document.createElement("a");
  a.href = href;
  a.textContent = label;
  if (className) a.className = className;
  if (isCurrent(href)) a.setAttribute("aria-current", "page");
  // "#" links are placeholders for pages that do not exist yet: do not jump to the top
  if (href === "#") a.addEventListener("click", (e) => e.preventDefault());
  li.append(a);
  return li;
}

// Adds .is-scrolled to the navbar once the page is scrolled past the hero
// (or 24px on pages that have no hero). The CSS does the frosted-glass look.
function watchScroll(header) {
  const hero = document.getElementById("home");
  let queued = false;

  const update = () => {
    queued = false;
    const limit = hero ? hero.offsetTop + hero.offsetHeight - header.offsetHeight : 24;
    header.classList.toggle("is-scrolled", window.scrollY > Math.max(limit, 24));
  };
  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  };

  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  update();
}

// On the home page, keeps the yellow underline on the link of the section you are viewing.
function watchSections(list) {
  const onHome = location.pathname === "/" || location.pathname === "/index.html";
  if (!onHome || !("IntersectionObserver" in window)) return;

  const links = new Map();
  list.querySelectorAll('a[href^="/#"]').forEach((a) => {
    const id = a.getAttribute("href").slice(2);
    if (document.getElementById(id)) links.set(id, a);
  });
  if (!links.size) return;

  const show = (id) =>
    links.forEach((a, key) => {
      if (key === id) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    });

  // a section counts as "current" while it crosses the middle of the screen
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && show(e.target.id)),
    { rootMargin: "-45% 0px -50% 0px" }
  );
  links.forEach((_, id) => io.observe(document.getElementById(id)));
}

export function mountNavbar() {
  let header = document.getElementById("navbar");
  if (!header) {
    header = document.createElement("header");
    header.id = "navbar";
    document.body.prepend(header);
  }

  const inner = document.createElement("nav");
  inner.className = "nav-inner";
  inner.setAttribute("aria-label", "Main");

  const brand = document.createElement("a");
  brand.className = "nav-brand";
  brand.href = "/";
  brand.setAttribute("aria-label", "Lusion AI home");
  const logo = document.createElement("img");
  logo.className = "nav-logo";
  logo.src = LOGO_SRC;
  logo.alt = "Lusion AI";
  logo.decoding = "async";
  // If the logo file is missing, show a text wordmark instead of a broken image
  logo.addEventListener(
    "error",
    () => {
      const word = document.createElement("span");
      word.className = "nav-wordmark";
      word.textContent = "Lusion AI";
      logo.replaceWith(word);
    },
    { once: true }
  );
  brand.append(logo);

  const toggle = document.createElement("button");
  toggle.className = "nav-toggle";
  toggle.type = "button";
  toggle.textContent = "Menu";
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-controls", "nav-links");

  const list = document.createElement("ul");
  list.className = "nav-links";
  list.id = "nav-links";
  const links = location.pathname === "/" || location.pathname === "/index.html" ? HOME_LINKS : PAGE_LINKS;
  links.forEach((l) => list.append(makeLink(l)));
  list.append(makeLink(NAV_CTA, "nav-cta"));

  const closeMenu = () => {
    header.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  };
  toggle.addEventListener("click", () => {
    const open = header.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  list.addEventListener("click", (e) => {
    if (e.target.closest("a")) closeMenu();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && header.classList.contains("open")) {
      closeMenu();
      toggle.focus();
    }
  });

  inner.append(brand, toggle, list);
  header.replaceChildren(inner);

  watchScroll(header);
  watchSections(list);
}