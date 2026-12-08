"use strict";

const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".nav");

function closeNavigation(returnFocus = false) {
  if (!menuButton || !navigation) return;
  navigation.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Open navigation");
  if (returnFocus) menuButton.focus();
}

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
    if (isOpen) {
      const firstLink = navigation.querySelector("a");
      if (firstLink && window.matchMedia("(max-width: 680px)").matches) firstLink.focus();
    }
  });

  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => closeNavigation(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navigation.classList.contains("open")) {
      closeNavigation(true);
    }
  });

  document.addEventListener("click", (event) => {
    if (navigation.classList.contains("open") &&
        !navigation.contains(event.target) &&
        !menuButton.contains(event.target)) {
      closeNavigation(false);
    }
  });

  window.addEventListener("resize", () => {
    if (!window.matchMedia("(max-width: 680px)").matches) closeNavigation(false);
  });
}

/* =========================================
   AUTOMATIC VISITOR-LOCAL DATE AND TIME
========================================= */

const localDate = document.querySelector("#philippines-date");
const localTime = document.querySelector("#philippines-time");
const localClockLabel = document.querySelector("#local-clock-label");

// Detect the timezone configured on the visitor's device.
const visitorTimezone =
  Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

const localDateFormatter = new Intl.DateTimeFormat("en", {
  timeZone: visitorTimezone,
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric"
});

const localTimeFormatter = new Intl.DateTimeFormat("en", {
  timeZone: visitorTimezone,
  hour: "numeric",
  minute: "2-digit",
  second: "2-digit",
  hour12: true
});

function updateLocalClock() {
  const now = new Date();

  if (localDate) {
    localDate.textContent = localDateFormatter.format(now);
    localDate.dateTime = now.toISOString();
  }

  if (localTime) {
    localTime.textContent = localTimeFormatter.format(now);
    localTime.dateTime = now.toISOString();
  }

  if (localClockLabel) {
    localClockLabel.textContent =
      `📍 YOUR LOCAL TIME · ${visitorTimezone}`;
  }
}

updateLocalClock();
window.setInterval(updateLocalClock, 1000);

/* =========================================
   DARK MODE TOGGLE
========================================= */

const themeButton = document.querySelector("#theme-toggle");

if (themeButton) {
  const themeIcon = themeButton.querySelector("span");
  let savedTheme = "light";

  try {
    savedTheme = localStorage.getItem("jayr-portfolio-theme") || "light";
  } catch (error) {
    // Continue with light mode if browser storage is unavailable.
  }

  function applyTheme(isDark, savePreference = false) {
    document.body.classList.toggle("theme-dark", isDark);

    if (themeIcon) {
      themeIcon.textContent = isDark ? "☀️" : "🌙";
    }

    const label = isDark ? "Switch to light mode" : "Switch to dark mode";

    themeButton.setAttribute("aria-label", label);
    themeButton.setAttribute("title", label);
    themeButton.setAttribute("aria-pressed", String(isDark));

    const themeColor = document.querySelector('meta[name="theme-color"]');

    if (themeColor) {
      themeColor.setAttribute("content", isDark ? "#091827" : "#102844");
    }

    if (savePreference) {
      try {
        localStorage.setItem(
          "jayr-portfolio-theme",
          isDark ? "dark" : "light"
        );
      } catch (error) {
        // The theme still works even if it cannot be saved.
      }
    }
  }

  applyTheme(savedTheme === "dark");

  themeButton.addEventListener("click", () => {
    const isDark = !document.body.classList.contains("theme-dark");
    applyTheme(isDark, true);
  });
}

/* =========================================
   SNOWFALL TOGGLE
========================================= */

const snowLayer = document.querySelector("#snow-layer");
const snowButton = document.querySelector("#snow-toggle");

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

const snowSymbols = ["❄", "❅", "❆"];

let snowEnabled = true;

try {
  snowEnabled =
    localStorage.getItem("jayr-portfolio-snow") !== "off";
} catch (error) {
  snowEnabled = true;
}

/* Create snowfall particles */

function createSnowfall() {
  if (!snowLayer || reducedMotion || !snowEnabled) return;

  snowLayer.replaceChildren();

  const isMobile = window.matchMedia("(max-width: 680px)").matches;
  const flakeCount = isMobile ? 6 : 12;
  const snowDotCount = isMobile ? 10 : 18;

  function addSnowElement(className, index) {
    const element = document.createElement("span");

    element.className = className;
    element.setAttribute("aria-hidden", "true");

    element.style.left = `${Math.random() * 100}%`;

    element.style.setProperty(
      "--snow-duration",
      `${14 + Math.random() * 16}s`
    );

    element.style.setProperty(
      "--snow-delay",
      `${-(Math.random() * 25)}s`
    );

    element.style.setProperty(
      "--snow-drift",
      `${Math.round(Math.random() * 60 - 30)}px`
    );

    if (className === "snowflake") {
      element.textContent =
        snowSymbols[index % snowSymbols.length];

      element.style.fontSize = `${9 + Math.random() * 10}px`;
    } else {
      element.style.setProperty(
        "--snow-size",
        `${2 + Math.random() * 3}px`
      );
    }

    snowLayer.appendChild(element);
  }

  for (let i = 0; i < flakeCount; i++) {
    addSnowElement("snowflake", i);
  }

  for (let i = 0; i < snowDotCount; i++) {
    addSnowElement("snow-dot", i);
  }
}

/* Update the button appearance and accessibility label */

function updateSnowButton() {
  if (!snowButton) return;

  const icon = snowButton.querySelector("span");

  if (reducedMotion) {
    snowButton.disabled = true;
    snowButton.setAttribute("aria-pressed", "false");
    snowButton.setAttribute(
      "aria-label",
      "Snowfall disabled by reduced motion settings"
    );
    snowButton.title =
      "Snowfall disabled by reduced motion settings";

    if (icon) icon.textContent = "🌬️";
    return;
  }

  snowButton.disabled = false;
  snowButton.setAttribute(
    "aria-pressed",
    String(snowEnabled)
  );

  const label = snowEnabled
    ? "Turn snowfall off"
    : "Turn snowfall on";

  snowButton.setAttribute("aria-label", label);
  snowButton.title = label;

  if (icon) {
    icon.textContent = snowEnabled ? "❄️" : "🌬️";
  }
}

/* Start or stop snowfall */

function applySnowfall() {
  if (!snowLayer) return;

  if (snowEnabled && !reducedMotion) {
    createSnowfall();
  } else {
    snowLayer.replaceChildren();
  }

  updateSnowButton();
}

/* Button interaction */

if (snowButton) {
  snowButton.addEventListener("click", () => {
    if (reducedMotion) return;

    snowEnabled = !snowEnabled;

    try {
      localStorage.setItem(
        "jayr-portfolio-snow",
        snowEnabled ? "on" : "off"
      );
    } catch (error) {
      // Snow toggle still works without saved preferences.
    }

    applySnowfall();
  });
}

applySnowfall();



// Copy buttons are used on the technical demonstration pages.
document.querySelectorAll("[data-copy-target]").forEach((button) => {
  button.addEventListener("click", async () => {
    const target = document.getElementById(button.dataset.copyTarget);
    if (!target) return;
    const text = target.innerText || target.textContent || "";
    const originalLabel = button.textContent;
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = "Copied";
    } catch (error) {
      button.textContent = "Select text to copy";
    }
    window.setTimeout(() => { button.textContent = originalLabel; }, 1800);
  });
});


/* =========================================
   PORTFOLIO NAVIGATION AND SCROLL EFFECTS
========================================= */

(() => {
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* Highlight the currently viewed navigation section */
  const nav = document.querySelector(".nav");

  if (nav && "IntersectionObserver" in window) {
    const navLinks = [...nav.querySelectorAll('a[href^="#"]')];

    const sectionTargets = navLinks
      .map((link) => ({
        link,
        target: document.querySelector(link.getAttribute("href"))
      }))
      .filter((item) => item.target);

    const activeObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          sectionTargets.forEach(({ link, target }) => {
            const isActive = target === entry.target;

            link.classList.toggle("is-active", isActive);

            if (isActive) {
              link.setAttribute("aria-current", "location");
            } else {
              link.removeAttribute("aria-current");
            }
          });
        });
      },
      {
        rootMargin: "-25% 0px -65% 0px",
        threshold: 0
      }
    );

    sectionTargets.forEach(({ target }) => {
      activeObserver.observe(target);
    });
  }

  /* Reveal cards and section content while scrolling */
  const revealSelectors = [
    ".section-heading",
    ".about-copy",
    ".skill-card",
    ".systems-panel",
    ".work-samples-heading",
    ".project-card",
    ".snapshot-card",
    ".timeline-item",
    ".credentials-intro",
    ".certificate-card",
    ".education-document",
    ".resume-panel > div",
    ".contact-inner > *"
  ];

  const revealElements = document.querySelectorAll(
    revealSelectors.join(",")
  );

  if (
    !reduceMotion &&
    "IntersectionObserver" in window
  ) {
    revealElements.forEach((element, index) => {
      element.classList.add("scroll-reveal");
      element.style.setProperty(
        "--reveal-delay",
        `${(index % 4) * 70}ms`
      );
    });

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -35px 0px"
      }
    );

    revealElements.forEach((element) => {
      revealObserver.observe(element);
    });
  }

  /* Top reading progress indicator */
  function updateScrollProgress() {
    const scrollableHeight =
      document.documentElement.scrollHeight - window.innerHeight;

    const progress = scrollableHeight > 0
      ? (window.scrollY / scrollableHeight) * 100
      : 0;

    document.documentElement.style.setProperty(
      "--scroll-progress",
      `${Math.min(100, Math.max(0, progress))}%`
    );
  }

  updateScrollProgress();

  window.addEventListener(
    "scroll",
    updateScrollProgress,
    { passive: true }
  );

  window.addEventListener("resize", updateScrollProgress);
})();
