/* Parul University. Site behaviour (vanilla JS, works with Bootstrap 5) */
(function () {
  "use strict";

  /* ===================== SETTINGS: EDIT THESE ===================== */

  // Where enquiry form submissions should go. Use a form service such as
  // Formspree (https://formspree.io), or your own admissions endpoint.
  // Example: "https://formspree.io/f/your-form-id"
  // Leave empty until you have one. The form will then show a message
  // asking visitors to email admissions instead of pretending to send.
  var FORM_ENDPOINT = "";

  // Admission notices, newest first. Add objects in this format:
  // { date: "2027-01-10", text: "Notice text here." }
  // Leave empty to show a message pointing visitors to the official site.
  var NOTICES = [];

  /* ================================================================ */

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* ---------- Notices ---------- */
  var noticeBody = document.getElementById("noticeBody");
  if (noticeBody) {
    var formatter = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });

    if (NOTICES.length === 0) {
      var emptyRow = document.createElement("tr");
      var emptyCell = document.createElement("td");
      emptyCell.colSpan = 2;
      emptyCell.textContent = "No notices right now. Check the official website for the latest announcements.";
      emptyRow.appendChild(emptyCell);
      noticeBody.appendChild(emptyRow);
    } else {
      NOTICES
        .slice()
        .sort(function (a, b) { return b.date.localeCompare(a.date); })
        .forEach(function (notice) {
          var parts = notice.date.split("-");
          var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));

          var row = document.createElement("tr");
          var dateCell = document.createElement("td");
          var textCell = document.createElement("td");
          dateCell.textContent = formatter.format(d);
          textCell.textContent = notice.text;
          row.appendChild(dateCell);
          row.appendChild(textCell);
          noticeBody.appendChild(row);
        });
    }
  }

  /* ---------- Programme search ---------- */
  var searchInput = document.getElementById("programmeSearch");
  var noResults = document.getElementById("noResults");

  function runSearch() {
    if (!searchInput) return;
    var query = searchInput.value.trim().toLowerCase();
    var anyVisible = false;

    // Search runs across all levels, so results appear in every tab.
    document.querySelectorAll("[data-programme-list] li").forEach(function (item) {
      var haystack = (item.getAttribute("data-name") + " " + item.textContent).toLowerCase();
      var match = query === "" || haystack.indexOf(query) !== -1;
      item.classList.toggle("d-none", !match);
      if (match) anyVisible = true;
    });

    if (noResults) {
      noResults.classList.toggle("d-none", anyVisible || query === "");
    }
  }

  if (searchInput) {
    searchInput.addEventListener("input", runSearch);
    searchInput.addEventListener("search", runSearch);
  }

  /* ---------- Sticky nav shadow and back-to-top ---------- */
  var nav = document.getElementById("siteNav");
  var backToTop = document.getElementById("backToTop");

  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    if (nav) nav.classList.toggle("is-scrolled", y > 24);
    if (backToTop) backToTop.classList.toggle("is-visible", y > 600);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (backToTop) {
    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- Close mobile menu after choosing a link ---------- */
  var navMenu = document.getElementById("navMenu");
  if (navMenu && window.bootstrap) {
    navMenu.querySelectorAll("a.nav-link, a.btn").forEach(function (link) {
      link.addEventListener("click", function () {
        if (navMenu.classList.contains("show")) {
          window.bootstrap.Collapse.getOrCreateInstance(navMenu).hide();
        }
      });
    });
  }

  /* ---------- Enquiry form ---------- */
  var form = document.getElementById("enquiryForm");
  var status = document.getElementById("formStatus");

  function setStatus(message, isError) {
    if (!status) return;
    status.textContent = message;
    status.classList.toggle("is-error", !!isError);
  }

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      event.stopPropagation();
      form.classList.add("was-validated");

      if (!form.checkValidity()) {
        setStatus("Please fix the highlighted fields.", true);
        var firstInvalid = form.querySelector(":invalid");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      // No endpoint configured yet: do not pretend the enquiry was sent.
      if (!FORM_ENDPOINT) {
        setStatus("Online enquiries are not available yet. Please email admissions@paruluniversity.ac.in or call 02668 260300.", true);
        return;
      }

      var submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;
      setStatus("Sending your enquiry...", false);

      fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form)
      })
        .then(function (response) {
          if (!response.ok) throw new Error("Request failed with status " + response.status);
          setStatus("Thank you. An admissions counsellor will contact you soon.", false);
          form.reset();
          form.classList.remove("was-validated");
        })
        .catch(function () {
          setStatus("Sorry, your enquiry could not be sent. Please try again or call 02668 260300.", true);
        })
        .finally(function () {
          if (submitBtn) submitBtn.disabled = false;
        });
    });

    // Clear the error once the user starts correcting the form.
    form.addEventListener("input", function () {
      if (status && status.classList.contains("is-error") && form.checkValidity()) {
        setStatus("", false);
      }
    });
  }
})();
