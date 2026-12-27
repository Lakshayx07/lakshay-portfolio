// Lakshay Yadav Portfolio (v2) — clean progressive interactions
(function () {
  "use strict";

  // 1. Dynamic copyright year
  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 2. Theme toggle with localStorage persistence (defaults to light)
  var themeToggle = document.getElementById("themeToggle");
  var sunIcon = themeToggle ? themeToggle.querySelector(".icon-sun") : null;
  var moonIcon = themeToggle ? themeToggle.querySelector(".icon-moon") : null;

  function syncThemeIcons() {
    var isDark = document.documentElement.getAttribute("data-theme") === "dark";
    if (sunIcon) sunIcon.style.display = isDark ? "none" : "block";
    if (moonIcon) moonIcon.style.display = isDark ? "block" : "none";
    if (themeToggle) {
      themeToggle.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
    }
  }

  function toggleTheme() {
    var isDark = document.documentElement.getAttribute("data-theme") === "dark";
    if (isDark) {
      document.documentElement.removeAttribute("data-theme");
      try { localStorage.setItem("ly-theme", "light"); } catch (e) {}
    } else {
      document.documentElement.setAttribute("data-theme", "dark");
      try { localStorage.setItem("ly-theme", "dark"); } catch (e) {}
    }
    syncThemeIcons();
  }

  syncThemeIcons();
  if (themeToggle) {
    themeToggle.addEventListener("click", toggleTheme);
  }

  // 3. Mobile navigation drawer
  var menuToggle = document.getElementById("menuToggle");
  var navLinks = document.getElementById("navLinks");
  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", function () {
      var open = navLinks.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(open));
    });
    navLinks.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 4. Toast helper
  var toastEl = document.getElementById("toast");
  var toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("visible");
    }, 2400);
  }

  // 5. Copy email handler
  function copyEmail(email) {
    var addr = email || "lakshayyadav288@gmail.com";
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(addr).then(
        function () { showToast("Copied " + addr); },
        function () { fallbackCopy(addr); }
      );
    } else {
      fallbackCopy(addr);
    }
  }

  function fallbackCopy(text) {
    var temp = document.createElement("textarea");
    temp.value = text;
    temp.setAttribute("readonly", "");
    temp.style.position = "absolute";
    temp.style.left = "-9999px";
    document.body.appendChild(temp);
    temp.select();
    try {
      document.execCommand("copy");
      showToast("Copied " + text);
    } catch (e) {
      showToast(text);
    }
    document.body.removeChild(temp);
  }

  document.querySelectorAll(".copy-email-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      copyEmail(btn.getAttribute("data-email"));
    });
  });

  // 6. Hero Inspector Tabs
  var inspectorTabs = Array.prototype.slice.call(document.querySelectorAll(".inspector-tab"));
  var inspectorPanels = Array.prototype.slice.call(document.querySelectorAll(".inspector-panel"));

  inspectorTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var targetId = tab.getAttribute("aria-controls");
      inspectorTabs.forEach(function (t) {
        var active = t === tab;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
      });
      inspectorPanels.forEach(function (panel) {
        panel.hidden = panel.id !== targetId;
      });
    });
  });

  // 7. Project Category Filter
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll(".filter-btn"));
  var filterItems = Array.prototype.slice.call(document.querySelectorAll("[data-category]"));

  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var filter = btn.getAttribute("data-filter");
      filterBtns.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      filterItems.forEach(function (item) {
        var cat = item.getAttribute("data-category");
        item.hidden = filter !== "all" && cat !== filter;
      });
    });
  });

  // 8. Expandable engineering notes drawers
  document.querySelectorAll(".expand-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var targetId = btn.getAttribute("aria-controls");
      var drawer = targetId ? document.getElementById(targetId) : null;
      if (!drawer) return;
      var isExpanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!isExpanded));
      drawer.hidden = isExpanded;
    });
  });

  // 9. Print snapshot button
  var printBtn = document.getElementById("printResumeBtn");
  if (printBtn) {
    printBtn.addEventListener("click", function () {
      window.print();
    });
  }

  // 10. Quick-Jump Command Palette (Ctrl+K / Cmd+K)
  var cmdTrigger = document.getElementById("cmdTrigger");
  var cmdBackdrop = document.getElementById("cmdBackdrop");
  var cmdInput = document.getElementById("cmdInput");
  var cmdItems = Array.prototype.slice.call(document.querySelectorAll("#cmdList li"));

  function openCmd() {
    if (!cmdBackdrop) return;
    cmdBackdrop.hidden = false;
    if (cmdInput) {
      cmdInput.value = "";
      filterCmd("");
      setTimeout(function () { cmdInput.focus(); }, 20);
    }
  }

  function closeCmd() {
    if (!cmdBackdrop) return;
    cmdBackdrop.hidden = true;
  }

  function filterCmd(query) {
    var q = query.trim().toLowerCase();
    cmdItems.forEach(function (li) {
      li.hidden = q.length > 0 && li.textContent.toLowerCase().indexOf(q) === -1;
    });
  }

  if (cmdTrigger) cmdTrigger.addEventListener("click", openCmd);
  if (cmdBackdrop) {
    cmdBackdrop.addEventListener("click", function (e) {
      if (e.target === cmdBackdrop) closeCmd();
    });
  }
  if (cmdInput) {
    cmdInput.addEventListener("input", function () {
      filterCmd(cmdInput.value);
    });
  }

  cmdItems.forEach(function (li) {
    var btn = li.querySelector("button");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var action = btn.getAttribute("data-action");
      var target = btn.getAttribute("data-target");
      closeCmd();
      if (action === "jump" && target) {
        var el = document.querySelector(target);
        if (el) {
          // Ensure filtered project is visible when jumping directly to it
          if (el.hidden) {
            var allBtn = document.querySelector('.filter-btn[data-filter="all"]');
            if (allBtn) allBtn.click();
          }
          el.scrollIntoView({ behavior: "smooth" });
        }
      } else if (action === "copy-email") {
        copyEmail("lakshayyadav288@gmail.com");
      } else if (action === "external" && target) {
        window.open(target, "_blank", "noopener,noreferrer");
      } else if (action === "print") {
        window.print();
      } else if (action === "theme") {
        toggleTheme();
      }
    });
  });

  document.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (cmdBackdrop && cmdBackdrop.hidden) openCmd();
      else closeCmd();
    } else if (e.key === "Escape" && cmdBackdrop && !cmdBackdrop.hidden) {
      closeCmd();
    }
  });

  // 11. Active nav section highlight on scroll
  var sections = Array.prototype.slice.call(document.querySelectorAll("main section[id]"));
  var navAnchors = Array.prototype.slice.call(document.querySelectorAll(".nav-links a[href^='#']"));

  function updateActiveNav() {
    var scrollPos = window.scrollY + 130;
    var currentId = "";
    sections.forEach(function (sec) {
      if (sec.offsetTop <= scrollPos) {
        currentId = sec.id;
      }
    });
    navAnchors.forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("href") === "#" + currentId);
    });
  }
  window.addEventListener("scroll", updateActiveNav, { passive: true });
  updateActiveNav();

  // 12. Subtle Scroll Reveal
  var revealEls = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window && revealEls.length > 0) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );
    revealEls.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("in-view");
    });
  }
})();
