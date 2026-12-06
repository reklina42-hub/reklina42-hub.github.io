const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
const themeToggle = document.getElementById("themeToggle");
const downloadCv = document.getElementById("downloadCv");

menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

document.querySelectorAll(".nav-links a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

// Dark / Light theme (remembered in the browser)
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  themeToggle.textContent = theme === "dark" ? "☀️" : "🌙";
  themeToggle.setAttribute(
    "aria-label",
    theme === "dark" ? "Switch to light mode" : "Switch to dark mode",
  );
}

let savedTheme = null;
try {
  savedTheme = localStorage.getItem("theme");
} catch (e) {}
applyTheme(savedTheme === "light" ? "light" : "dark");

themeToggle.addEventListener("click", () => {
  const next =
    document.documentElement.getAttribute("data-theme") === "dark"
      ? "light"
      : "dark";
  applyTheme(next);
  try {
    localStorage.setItem("theme", next);
  } catch (e) {}
});

// Print the CV section. In the print dialog, choose "Save as PDF".
downloadCv.addEventListener("click", () => {
  window.print();
});

// Reveal elements as they enter the screen
const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 },
);

document
  .querySelectorAll(".reveal")
  .forEach((element) => revealObserver.observe(element));

// Highlight the current navigation section
const sections = document.querySelectorAll("main section[id]");
const navItems = document.querySelectorAll(".nav-links a[href^='#']");
const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        navItems.forEach((link) => {
          link.classList.toggle(
            "active",
            link.getAttribute("href") === `#${entry.target.id}`,
          );
        });
      }
    });
  },
  { rootMargin: "-35% 0px -55% 0px" },
);
sections.forEach((section) => sectionObserver.observe(section));

document.getElementById("year").textContent = new Date().getFullYear();

// Visitor tracking (privacy-friendly): one anonymous visit per browser tab session.
// Configure Supabase in supabase-config.js before publishing.
(async function trackPortfolioVisit() {
  const config = window.PORTFOLIO_SUPABASE || {};
  if (
    !config.url ||
    !config.anonKey ||
    config.url.includes("YOUR_PROJECT") ||
    config.anonKey.includes("YOUR_SUPABASE")
  ) {
    console.info(
      "Visitor tracking is not connected yet. Add Supabase credentials in supabase-config.js.",
    );
    return;
  }
  if (!window.supabase?.createClient) return;

  const sourceFromUrl = new URLSearchParams(location.search)
    .get("utm_source")
    ?.toLowerCase();
  const referrer = document.referrer;
  const refHost = (() => {
    try {
      return referrer ? new URL(referrer).hostname.toLowerCase() : "";
    } catch {
      return "";
    }
  })();
  let source = "other";
  const candidate = sourceFromUrl || refHost;
  if (
    candidate.includes("facebook") ||
    candidate === "fb" ||
    candidate === "meta"
  )
    source = "facebook";
  else if (candidate.includes("telegram") || candidate === "tg")
    source = "telegram";
  else if (candidate && !["direct", "none"].includes(candidate))
    source = "other";

  // sessionStorage avoids repeatedly counting refreshes in the same tab session.
  const visitKey = "rek_lina_visit_recorded_v1";
  try {
    if (sessionStorage.getItem(visitKey)) return;
  } catch (_) {}

  const client = window.supabase.createClient(config.url, config.anonKey);

  const sessionId = crypto.randomUUID();

  const { error } = await client.from("visitor_events").insert({
    visitor_id: sessionId,
    source: source,
    referrer: referrer || null,
    page_path: location.pathname,
  });

  if (!error) {
    try {
      sessionStorage.setItem(visitKey, "1");
    } catch (_) {}
  } else {
    console.warn("Visitor tracking could not save this visit:", error.message);
  }
})();
