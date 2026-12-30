/* =============================================================
   CASA DREAMVILLE – SCRIPTS
   1. Settings
   2. Scroll animations + footer year
   3. Buttons that pre-fill "Interested in"
   4. Floor plan tabs
   5. Unit table filter (1 / 2 / 3 BHK)
   6. Full-size image viewer
   7. EMI calculator
   8. Enquiry form: checks and sending
   ============================================================= */

/* -----------------------------------------------------------
   0. TRACKING (Google Tag Manager dataLayer)
   Sends events GTM can use as triggers. Never sends names,
   phone numbers or emails – Google Analytics does not allow
   personal details.
   ----------------------------------------------------------- */
window.dataLayer = window.dataLayer || [];
function casaTrack(eventName, params) {
  window.dataLayer.push(Object.assign({ event: eventName }, params || {}));
}

(function () {
  "use strict";

  /* -----------------------------------------------------------
     1. SETTINGS
     WHATSAPP_NUMBER  digits only, with 91 – enquiries open WhatsApp
                      with the visitor's details filled in
     SALES_PHONE      shown if sending fails
     WEB3FORMS_KEY    optional – if added, enquiries are emailed
                      (via https://web3forms.com) instead of WhatsApp
     ----------------------------------------------------------- */
  const WHATSAPP_NUMBER = "919007724035";
  const SALES_PHONE     = "90077 24035";
  const WEB3FORMS_KEY   = "f7c36e38-4b61-4cdc-b292-d997554840b0";

  const WEB3FORMS_URL = "https://api.web3forms.com/submit";


  /* -----------------------------------------------------------
     2. SCROLL ANIMATIONS + FOOTER YEAR
     ----------------------------------------------------------- */
  const revealItems = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();


  /* -----------------------------------------------------------
     3. BUTTONS THAT PRE-FILL "INTERESTED IN"
     ----------------------------------------------------------- */
  const configSelect = document.getElementById("config");

  document.querySelectorAll("[data-config]").forEach((button) => {
    button.addEventListener("click", () => {
      if (configSelect) configSelect.value = button.dataset.config;
    });
  });


  /* -----------------------------------------------------------
     4. FLOOR PLAN TABS
     ----------------------------------------------------------- */
  const planTabs = document.querySelectorAll(".plan-tab");

  planTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      planTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
        const panel = document.getElementById(t.dataset.plan);
        if (panel) {
          panel.hidden = !active;
          panel.classList.toggle("is-active", active);
        }
      });
    });
  });


  /* -----------------------------------------------------------
     5. UNIT TABLE FILTER
     ----------------------------------------------------------- */
  const unitFilters = document.querySelectorAll(".unit-filter");
  const unitRows = document.querySelectorAll("#unitRows tr");

  unitFilters.forEach((button) => {
    button.addEventListener("click", () => {
      const type = button.dataset.type;
      unitFilters.forEach((b) => {
        const active = b === button;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", active ? "true" : "false");
      });
      unitRows.forEach((row) => {
        row.classList.toggle("is-hidden", type !== "all" && row.dataset.type !== type);
      });
    });
  });


  /* -----------------------------------------------------------
     6. FULL-SIZE IMAGE VIEWER
     ----------------------------------------------------------- */
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  let lastFocus = null;

  function openLightbox(href, caption) {
    lastFocus = document.activeElement;
    lightboxImg.src = href;
    lightboxImg.alt = caption || "";
    lightboxCaption.textContent = caption || "";
    lightbox.hidden = false;
    document.body.classList.add("no-scroll");
    lightbox.querySelector(".lightbox-close").focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    lightboxImg.src = "";
    document.body.classList.remove("no-scroll");
    if (lastFocus) lastFocus.focus();
  }

  document.querySelectorAll("[data-lightbox]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      openLightbox(link.getAttribute("href"), link.dataset.caption);
    });
  });

  if (lightbox) {
    lightbox.addEventListener("click", (event) => {
      if (event.target !== lightboxImg) closeLightbox();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !lightbox.hidden) closeLightbox();
    });
  }


  /* -----------------------------------------------------------
     7. EMI CALCULATOR (indicative only)
     ----------------------------------------------------------- */
  const emiFields = ["emiPrice", "emiDown", "emiRate", "emiYears"].map((id) => document.getElementById(id));
  const emiValue = document.getElementById("emiValue");
  const emiLoan = document.getElementById("emiLoan");
  const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

  function updateEMI() {
    const price = Number(emiFields[0].value) || 0;
    const downPct = Math.min(Math.max(Number(emiFields[1].value) || 0, 0), 90);
    const yearlyRate = Number(emiFields[2].value) || 0;
    const years = Number(emiFields[3].value) || 0;

    const loan = price * (1 - downPct / 100);
    const months = years * 12;
    const r = yearlyRate / 12 / 100;

    let emi = 0;
    if (loan > 0 && months > 0) {
      emi = r > 0 ? (loan * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1) : loan / months;
    }

    emiValue.textContent = rupees.format(Math.round(emi)) + " / month";
    emiLoan.textContent = "Loan amount: " + rupees.format(Math.round(loan));
  }

  // Tell GTM once the visitor stops changing the numbers (1.5 s pause)
  let emiTimer = null;
  function trackEMI() {
    clearTimeout(emiTimer);
    emiTimer = setTimeout(() => {
      const price = Number(emiFields[0].value) || 0;
      const downPct = Math.min(Math.max(Number(emiFields[1].value) || 0, 0), 90);
      casaTrack("emi_calculate", {
        property_price: price,
        down_payment_percent: downPct,
        loan_amount: Math.round(price * (1 - downPct / 100)),
        interest_rate: Number(emiFields[2].value) || 0,
        tenure_years: Number(emiFields[3].value) || 0,
        emi_amount: Number(emiValue.textContent.replace(/[^0-9]/g, "")) || 0,
      });
    }, 1500);
  }

  if (emiFields.every(Boolean)) {
    emiFields.forEach((field) => {
      field.addEventListener("input", updateEMI);
      field.addEventListener("input", trackEMI);
    });
    updateEMI();
  }


  /* -----------------------------------------------------------
     8. ENQUIRY FORM
     ----------------------------------------------------------- */
  const form = document.getElementById("enquiryForm");
  if (!form) return;

  const statusBox = document.getElementById("formStatus");

  const rules = {
    fullName: (v) => (v.trim().length >= 2 ? "" : "Please enter your full name."),
    phone: (v) => {
      const digits = v.replace(/\D/g, "");
      return digits.length >= 10 && digits.length <= 13 ? "" : "Please enter a valid phone number (10 digits).";
    },
  };

  function validateField(id) {
    const input = document.getElementById(id);
    const message = rules[id](input.value);
    const wrapper = input.closest(".field");
    const errorBox = document.getElementById(id + "-error");

    wrapper.classList.toggle("has-error", Boolean(message));
    input.setAttribute("aria-invalid", message ? "true" : "false");
    if (message) {
      input.setAttribute("aria-describedby", id + "-error");
    } else {
      input.removeAttribute("aria-describedby");
    }
    errorBox.textContent = message;
    return !message;
  }

  Object.keys(rules).forEach((id) => {
    const input = document.getElementById(id);
    input.addEventListener("blur", () => validateField(id));
    input.addEventListener("input", () => {
      if (input.closest(".field").classList.contains("has-error")) validateField(id);
    });
  });

  function showStatus(type, html) {
    statusBox.className = "form-status is-" + type;
    statusBox.innerHTML = html;
    statusBox.hidden = false;
  }

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  function collectData() {
    const data = {};
    new FormData(form).forEach((value, key) => {
      if (key === "botcheck") return;
      data[key] = String(value).trim();
    });
    return data;
  }

  function buildMessage(data) {
    return [
      "New enquiry – Casa Dreamville",
      "Name: " + data.full_name,
      "Phone: " + data.phone,
      "Interested in: " + (data.interested_in || "-"),
      "Message: " + (data.message || "-"),
    ].join("\n");
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    // Spam trap: people never tick this hidden box
    const trap = form.querySelector('[name="botcheck"]');
    if (trap && trap.checked) return;

    // 1. Check the required fields
    const ids = Object.keys(rules);
    const results = ids.map(validateField);
    const firstInvalid = ids.find((id, i) => !results[i]);

    if (firstInvalid) {
      showStatus("error", "Please check the highlighted fields.");
      document.getElementById(firstInvalid).focus();
      return;
    }

    const data = collectData();
    const name = escapeHtml(data.full_name.split(" ")[0]);
    const button = form.querySelector('button[type="submit"]');

    // 2a. Web3Forms key added: email the enquiry
    if (WEB3FORMS_KEY) {
      const buttonText = button.textContent;
      button.disabled = true;
      button.textContent = "Sending…";
      try {
        const response = await fetch(WEB3FORMS_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            access_key: WEB3FORMS_KEY,
            subject: "New Casa Dreamville enquiry – " + data.full_name,
            from_name: "Casa Dreamville website",
            "Lead type": "Contact form",
            "Name": data.full_name,
            "Phone": data.phone,
            "Interested in": data.interested_in || "-",
            "Message": data.message || "-",
          }),
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || result.success !== true) throw new Error(result.message || "Request failed");

        casaTrack("form_submit", { form_name: "contact", interested_in: data.interested_in || "not selected" });
        form.reset();
        showStatus("success", "Thank you, " + name + ". Our team will call you back shortly.");
      } catch (error) {
        showStatus("error", 'Sorry, your enquiry could not be sent. Please call us on <a href="tel:+91' + SALES_PHONE.replace(/\D/g, "") + '">' + SALES_PHONE + "</a>.");
      } finally {
        button.disabled = false;
        button.textContent = buttonText;
      }
      return;
    }

    // 2b. Otherwise: open WhatsApp with the details filled in
    casaTrack("form_submit", { form_name: "contact_whatsapp", interested_in: data.interested_in || "not selected" });
    window.open("https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(buildMessage(data)), "_blank", "noopener");
    showStatus("success", "Thank you, " + name + ". WhatsApp has opened with your details – please press <strong>Send</strong> to reach our team, or call " + SALES_PHONE + ".");
  });
})();


/* -----------------------------------------------------------
   9. BROCHURE DOWNLOAD
   The visitor fills in the form, the details are emailed to
   you through Web3Forms, and only then the brochure downloads.
   ----------------------------------------------------------- */
(function () {
  "use strict";

  // Casa Dreamville Web3Forms key – leads go to the Casa inbox
  const BROCHURE_WEB3FORMS_KEY = "f7c36e38-4b61-4cdc-b292-d997554840b0";
  const BROCHURE_FILE = "casa-dreamville-brochure.pdf";
  const SALES_PHONE = "90077 24035";

  const modal = document.getElementById("brochureModal");
  const form = document.getElementById("brochureForm");
  const statusBox = document.getElementById("brochureStatus");
  if (!modal || !form) return;

  let lastFocus = null;

  function openModal() {
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add("no-scroll");
    document.getElementById("bName").focus();
  }

  function closeModal() {
    modal.hidden = true;
    document.body.classList.remove("no-scroll");
    if (lastFocus) lastFocus.focus();
  }

  document.querySelectorAll("[data-brochure]").forEach((btn) => {
    btn.addEventListener("click", openModal);
  });
  modal.querySelector(".brochure-close").addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });

  /* ---------- validation ---------- */
  const rules = {
    bName: (v) => (v.trim().length >= 2 ? "" : "Please enter your full name."),
    bPhone: (v) => {
      const digits = v.replace(/\D/g, "");
      return digits.length >= 10 && digits.length <= 13 ? "" : "Please enter a valid phone number (10 digits).";
    },
    bEmail: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Please enter a valid email address."),
  };

  function validateField(id) {
    const input = document.getElementById(id);
    const message = rules[id](input.value);
    const errorBox = document.getElementById(id + "-error");
    input.closest(".field").classList.toggle("has-error", Boolean(message));
    input.setAttribute("aria-invalid", message ? "true" : "false");
    if (message) {
      input.setAttribute("aria-describedby", id + "-error");
    } else {
      input.removeAttribute("aria-describedby");
    }
    errorBox.textContent = message;
    return !message;
  }

  Object.keys(rules).forEach((id) => {
    const input = document.getElementById(id);
    input.addEventListener("blur", () => validateField(id));
    input.addEventListener("input", () => {
      if (input.closest(".field").classList.contains("has-error")) validateField(id);
    });
  });

  function showStatus(type, html) {
    statusBox.className = "form-status is-" + type;
    statusBox.innerHTML = html;
    statusBox.hidden = false;
  }

  function startDownload() {
    const link = document.createElement("a");
    link.href = BROCHURE_FILE;
    link.download = "Casa-Dreamville-Brochure.pdf";
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  /* ---------- submit ---------- */
  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const trap = form.querySelector('[name="botcheck"]');
    if (trap && trap.checked) return;

    const ids = Object.keys(rules);
    const results = ids.map(validateField);
    const firstInvalid = ids.find((id, i) => !results[i]);
    if (firstInvalid) {
      showStatus("error", "Please check the highlighted fields.");
      document.getElementById(firstInvalid).focus();
      return;
    }

    const name = document.getElementById("bName").value.trim();
    const phone = document.getElementById("bPhone").value.trim();
    const email = document.getElementById("bEmail").value.trim();
    const config = document.getElementById("bConfig").value || "-";

    const button = form.querySelector('button[type="submit"]');
    const buttonText = button.textContent;
    button.disabled = true;
    button.textContent = "Sending…";
    statusBox.hidden = true;

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: BROCHURE_WEB3FORMS_KEY,
          subject: "Casa Dreamville – brochure download – " + name,
          from_name: "Casa Dreamville website",
          replyto: email,
          "Lead type": "Brochure download",
          "Name": name,
          "Phone": phone,
          "Email": email,
          "Interested in": config,
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.success !== true) throw new Error(result.message || "Request failed");

      // Details reached the inbox – now give the brochure
      casaTrack("form_submit", { form_name: "brochure", interested_in: config === "-" ? "not selected" : config });
      casaTrack("brochure_download", { file_name: "Casa-Dreamville-Brochure.pdf" });
      startDownload();
      form.reset();
      showStatus(
        "success",
        "Thank you! Your brochure is downloading. If it doesn't start, " +
          '<a href="' + BROCHURE_FILE + '" download="Casa-Dreamville-Brochure.pdf">tap here to download</a>.'
      );
    } catch (error) {
      showStatus(
        "error",
        "Sorry, we couldn't send your details just now. Please try again, or call us on " +
          '<a href="tel:+91' + SALES_PHONE.replace(/\D/g, "") + '">' + SALES_PHONE + "</a>."
      );
    } finally {
      button.disabled = false;
      button.textContent = buttonText;
    }
  });
})();

/* -----------------------------------------------------------
   10. VIDEOS – switch between the three teasers
   ----------------------------------------------------------- */
(function () {
  "use strict";

  const player = document.getElementById("teaserPlayer");
  const thumbs = document.querySelectorAll(".video-thumb");
  if (!player || !thumbs.length) return;

  // Tell GTM the first time each teaser starts playing
  const playedOnce = new Set();
  player.addEventListener("play", () => {
    const active = document.querySelector(".video-thumb.is-active strong");
    const title = active ? active.textContent : "Teaser";
    if (playedOnce.has(title)) return;
    playedOnce.add(title);
    casaTrack("video_play", { video_title: title });
  });

  thumbs.forEach((thumb) => {
    thumb.addEventListener("click", () => {
      thumbs.forEach((t) => {
        const active = t === thumb;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
      });

      player.pause();
      player.poster = thumb.dataset.poster;
      player.querySelector("source").src = thumb.dataset.video;
      player.load();
      player.play().catch(() => {});
    });
  });
})();

/* -----------------------------------------------------------
   11. HERO VIDEO – starts muted (browsers only allow that),
   the button turns the music on/off, and the video pauses
   when the hero is scrolled out of view.
   ----------------------------------------------------------- */
(function () {
  "use strict";

  const video = document.getElementById("heroVideo");
  const toggle = document.getElementById("soundToggle");
  if (!video || !toggle) return;

  const label = toggle.querySelector("span");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let inView = true;

  if (reduceMotion) {
    video.removeAttribute("autoplay");
    video.pause();
  }

  function setSound(on) {
    video.muted = !on;
    toggle.classList.toggle("is-on", on);
    toggle.setAttribute("aria-pressed", on ? "true" : "false");
    label.textContent = on ? "Sound on" : "Play with sound";
    if (on) video.play().catch(() => {});
  }

  toggle.addEventListener("click", () => {
    const turningOn = video.muted;
    setSound(turningOn);
    if (turningOn) casaTrack("hero_sound_on", { video_title: "Hero video" });
  });

  // Pause when the hero is off screen, resume when it comes back
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      inView = entries[0].isIntersecting;
      if (!inView) {
        video.pause();
      } else if (!reduceMotion || !video.muted) {
        video.play().catch(() => {});
      }
    }, { threshold: 0.25 }).observe(video.closest(".hero"));
  }
})();

/* -----------------------------------------------------------
   12. QUICK ENQUIRY (below the hero) – emailed via Web3Forms
   ----------------------------------------------------------- */
(function () {
  "use strict";

  // Casa Dreamville Web3Forms key – leads go to the Casa inbox
  const QUICK_WEB3FORMS_KEY = "f7c36e38-4b61-4cdc-b292-d997554840b0";
  const SALES_PHONE = "90077 24035";

  const form = document.getElementById("quickForm");
  const statusBox = document.getElementById("quickStatus");
  if (!form) return;

  const rules = {
    qName: (v) => (v.trim().length >= 2 ? "" : "Please enter your name."),
    qPhone: (v) => {
      const digits = v.replace(/\D/g, "");
      return digits.length >= 10 && digits.length <= 13 ? "" : "Please enter a valid 10-digit number.";
    },
  };

  function validateField(id) {
    const input = document.getElementById(id);
    const message = rules[id](input.value);
    input.closest(".field").classList.toggle("has-error", Boolean(message));
    input.setAttribute("aria-invalid", message ? "true" : "false");
    if (message) {
      input.setAttribute("aria-describedby", id + "-error");
    } else {
      input.removeAttribute("aria-describedby");
    }
    document.getElementById(id + "-error").textContent = message;
    return !message;
  }

  Object.keys(rules).forEach((id) => {
    const input = document.getElementById(id);
    input.addEventListener("blur", () => validateField(id));
    input.addEventListener("input", () => {
      if (input.closest(".field").classList.contains("has-error")) validateField(id);
    });
  });

  function showStatus(type, html) {
    statusBox.className = "form-status quick-status is-" + type;
    statusBox.innerHTML = html;
    statusBox.hidden = false;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const trap = form.querySelector('[name="botcheck"]');
    if (trap && trap.checked) return;

    const ids = Object.keys(rules);
    const results = ids.map(validateField);
    const firstInvalid = ids.find((id, i) => !results[i]);
    if (firstInvalid) {
      statusBox.hidden = true;
      document.getElementById(firstInvalid).focus();
      return;
    }

    const name = document.getElementById("qName").value.trim();
    const phone = document.getElementById("qPhone").value.trim();
    const config = document.getElementById("qConfig").value || "-";

    const button = form.querySelector('button[type="submit"]');
    const buttonText = button.textContent;
    button.disabled = true;
    button.textContent = "Sending…";
    statusBox.hidden = true;

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: QUICK_WEB3FORMS_KEY,
          subject: "Casa Dreamville – quick enquiry – " + name,
          from_name: "Casa Dreamville website",
          "Lead type": "Quick enquiry (top of page)",
          "Name": name,
          "Phone": phone,
          "Looking for": config,
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.success !== true) throw new Error(result.message || "Request failed");

      casaTrack("form_submit", { form_name: "quick_enquiry", interested_in: config === "-" ? "not selected" : config });
      form.reset();
      showStatus("success", "Thank you, " + name.split(" ")[0] + "! Our team will call you shortly.");
    } catch (error) {
      showStatus(
        "error",
        "Sorry, we couldn't send your enquiry just now. Please try again, or call us on " +
          '<a href="tel:+91' + SALES_PHONE.replace(/\D/g, "") + '">' + SALES_PHONE + "</a>."
      );
    } finally {
      button.disabled = false;
      button.textContent = buttonText;
    }
  });
})();
