/* site.js: the page's only script. It does three small jobs:
     1. the Dark / Light switch, remembered in localStorage;
     2. the Copy button next to the email address;
     3. marking the nav link for the section on screen.
   The inline script in index.html's <head> picks the starting theme before the
   first paint; this file runs once the HTML is parsed (it's loaded with defer).
   No libraries, no network requests, no cookies. */
(function () {
  "use strict";

  var root = document.documentElement;


  /* 1. Theme ---------------------------------------------------------------- */

  var STORAGE_KEY = "theme";
  // Browser UI colour (the address bar on phones). Keep in step with --bg in styles.css.
  var THEME_COLORS = { dark: "#0b0b0c", light: "#f5f3ee" };

  var toggle = document.querySelector(".theme-switch");
  var themeMeta = document.querySelector('meta[name="theme-color"]');

  function savedTheme() {
    try {
      var value = localStorage.getItem(STORAGE_KEY);
      return value === "light" || value === "dark" ? value : null;
    } catch (error) {
      return null; // storage blocked (private mode, strict settings)
    }
  }

  function saveTheme(theme) {
    try { localStorage.setItem(STORAGE_KEY, theme); } catch (error) { /* not saved; still works */ }
  }

  function currentTheme() {
    return root.getAttribute("data-theme") === "light" ? "light" : "dark";
  }

  // Keep the switch's state and the browser UI colour in step with the theme.
  function syncControls(theme) {
    if (toggle) toggle.setAttribute("aria-checked", theme === "dark" ? "true" : "false");
    if (themeMeta) themeMeta.setAttribute("content", THEME_COLORS[theme]);
  }

  function applyTheme(theme) {
    // Pause transitions while the colours change, so everything swaps at once.
    // Reading a computed style makes the browser apply the new colours now,
    // before the class comes off again.
    root.classList.add("theme-changing");
    root.setAttribute("data-theme", theme);
    syncControls(theme);
    void window.getComputedStyle(document.body).backgroundColor;
    root.classList.remove("theme-changing");
  }

  syncControls(currentTheme());

  if (toggle) {
    toggle.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      applyTheme(next);
      saveTheme(next);
    });
  }

  // Until the visitor picks a theme, follow the system setting if it changes.
  if (window.matchMedia) {
    var prefersLight = window.matchMedia("(prefers-color-scheme: light)");
    var onSystemChange = function (event) {
      if (!savedTheme()) applyTheme(event.matches ? "light" : "dark");
    };
    if (prefersLight.addEventListener) {
      prefersLight.addEventListener("change", onSystemChange);
    } else if (prefersLight.addListener) {
      prefersLight.addListener(onSystemChange); // Safari 13 and older
    }
  }

  // A choice made in another tab of this site applies here too.
  window.addEventListener("storage", function (event) {
    if (event.key !== STORAGE_KEY) return;
    var theme = savedTheme();
    if (theme && theme !== currentTheme()) applyTheme(theme);
  });


  /* 2. Copy the email address ------------------------------------------------- */

  var copyButton = document.querySelector(".copy-email");
  var copyStatus = document.querySelector(".copy-status"); // role="status": screen readers announce changes
  var clearTimer = null;

  function announce(message) {
    if (!copyStatus) return;
    copyStatus.textContent = message;
    window.clearTimeout(clearTimer);
    clearTimer = window.setTimeout(function () { copyStatus.textContent = ""; }, 4000);
  }

  // For browsers without the Clipboard API, or pages not served over HTTPS
  // (a file:// preview).
  function legacyCopy(text) {
    var field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.top = "0";
    field.style.left = "0";
    field.style.opacity = "0";
    document.body.appendChild(field);
    field.select();
    var copied = false;
    try { copied = document.execCommand("copy"); } catch (error) { copied = false; }
    document.body.removeChild(field);
    copyButton.focus(); // select() moved focus to the hidden field; give it back
    return copied;
  }

  if (copyButton) {
    copyButton.addEventListener("click", function () {
      var text = copyButton.getAttribute("data-copy");
      var done = function () { announce("Copied to clipboard."); };
      var fallback = function () {
        if (legacyCopy(text)) done();
        else announce("Couldn't copy here. Select the address instead.");
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done, fallback);
      } else {
        fallback();
      }
    });
  }


  /* 3. Mark the nav link for the section on screen ------------------------------- */

  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.site-nav a[href^="#"]'));
  var sections = navLinks
    .map(function (link) { return document.getElementById(link.getAttribute("href").slice(1)); })
    .filter(Boolean);

  function markCurrentSection() {
    var line = window.innerHeight * 0.35; // a section counts once its top passes this line
    var current = null;
    var atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;

    if (atBottom) {
      current = sections[sections.length - 1]; // short last section: mark it at the end of the page
    } else {
      sections.forEach(function (section) {
        if (section.getBoundingClientRect().top <= line) current = section;
      });
    }

    navLinks.forEach(function (link) {
      var on = current !== null && link.getAttribute("href") === "#" + current.id;
      link.classList.toggle("is-active", on);
    });
  }

  if (sections.length) {
    var queued = false;
    var queue = function () {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(function () {
        queued = false;
        markCurrentSection();
      });
    };
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    markCurrentSection();
  }
})();
