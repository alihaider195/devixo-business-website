/* DEVIXO SOLUTIONS — Vanilla JavaScript interactions */
document.addEventListener("DOMContentLoaded", () => {
  // 1. Responsive navigation menu
  const menuToggle = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");
  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
      navLinks.classList.toggle("open", !isOpen);
    });
    navLinks.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    }));
  }

  // 2. FAQ accordion (allow one answer open at a time)
  document.querySelectorAll(".faq-question").forEach(button => {
    const answerId = button.getAttribute("aria-controls");
    const answer = answerId ? document.getElementById(answerId) : null;
    if (answer) answer.setAttribute("aria-hidden", "true");
    button.addEventListener("click", () => {
      const current = button.closest(".faq-item");
      document.querySelectorAll(".faq-item").forEach(item => {
        if (item !== current) {
          item.classList.remove("open");
          const closedButton = item.querySelector(".faq-question");
          const closedAnswerId = closedButton?.getAttribute("aria-controls");
          closedButton?.setAttribute("aria-expanded", "false");
          if (closedAnswerId) document.getElementById(closedAnswerId)?.setAttribute("aria-hidden", "true");
        }
      });
      const willOpen = !current.classList.contains("open");
      current.classList.toggle("open", willOpen);
      button.setAttribute("aria-expanded", String(willOpen));
      if (answer) answer.setAttribute("aria-hidden", String(!willOpen));
    });
  });

  // 3. Contact form validation (front-end demo only)
  const form = document.querySelector("#contactForm");
  if (form) {
    form.addEventListener("submit", event => {
      event.preventDefault();
      const feedback = form.querySelector(".form-feedback");
      let valid = true;
      const checks = [
        { field: form.elements.name, message: "Please enter at least 2 characters." },
        { field: form.elements.email, message: "Please enter a valid email address." },
        { field: form.elements.message, message: "Please enter at least 10 characters." }
      ];
      checks.forEach(({ field, message }) => {
        const value = field.value.trim();
        let fieldValid = value.length >= (field.name === "name" ? 2 : field.name === "message" ? 10 : 1);
        if (field.name === "email") fieldValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
        field.classList.toggle("invalid", !fieldValid);
        const error = field.parentElement.querySelector(".field-error");
        if (error) error.textContent = fieldValid ? "" : message;
        if (!fieldValid) valid = false;
      });
      if (!valid) {
        feedback.textContent = "Please check the highlighted fields and try again.";
        feedback.className = "form-feedback error";
        return;
      }
      feedback.textContent = "Looks good! This demo form is validated, but it is not connected to a message service yet.";
      feedback.className = "form-feedback success";
      form.reset();
      form.querySelectorAll(".invalid").forEach(field => field.classList.remove("invalid"));
    });
    form.querySelectorAll("input, textarea").forEach(field => field.addEventListener("input", () => {
      field.classList.remove("invalid");
      const error = field.parentElement.querySelector(".field-error");
      if (error) error.textContent = "";
    }));
  }

  // 4. Scroll-to-top button
  const backTop = document.querySelector(".back-top");
  if (backTop) {
    const updateBackTop = () => backTop.classList.toggle("visible", window.scrollY > 420);
    window.addEventListener("scroll", updateBackTop, { passive: true });
    updateBackTop();
    backTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

  // 5. Animated counters (runs when the stats section enters the viewport)
  const counters = document.querySelectorAll(".counter");
  if (counters.length && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = Number(el.dataset.target || 0);
        const duration = 1200;
        const start = performance.now();
        const animate = now => {
          const progress = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = String(Math.round(target * eased)) + (target === 100 ? "%" : "+");
          if (progress < 1) requestAnimationFrame(animate);
        };
        requestAnimationFrame(animate);
        observer.unobserve(el);
      });
    }, { threshold: 0.5 });
    counters.forEach(counter => observer.observe(counter));
  } else {
    counters.forEach(counter => counter.textContent = counter.dataset.target || "0");
  }

  // 6. Typing animation for the hero headline accent (graceful static fallback)
  const typingTarget = document.querySelector("[data-typing]");
  if (typingTarget) {
    const words = (typingTarget.dataset.typing || "").split("|").filter(Boolean);
    if (words.length) {
      let wordIndex = 0, charIndex = 0, deleting = false;
      const tick = () => {
        const word = words[wordIndex];
        typingTarget.textContent = word.slice(0, charIndex);
        if (!deleting && charIndex < word.length) charIndex++;
        else if (!deleting) { deleting = true; setTimeout(tick, 1100); return; }
        else if (charIndex > 0) charIndex--;
        else { deleting = false; wordIndex = (wordIndex + 1) % words.length; }
        setTimeout(tick, deleting ? 55 : 95);
      };
      tick();
    }
  }

  // 7. Portfolio category filters
  const filterButtons = document.querySelectorAll(".filter-btn");
  const portfolioItems = document.querySelectorAll(".portfolio-item");
  filterButtons.forEach(button => button.addEventListener("click", () => {
    filterButtons.forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    const filter = button.dataset.filter;
    portfolioItems.forEach(item => {
      item.classList.toggle("hidden", filter !== "all" && item.dataset.category !== filter);
    });
  }));

  // 8. Dark / light mode toggle (created as a small accessible control)
  const themeToggle = document.createElement("button");
  themeToggle.className = "theme-toggle";
  themeToggle.type = "button";
  themeToggle.setAttribute("aria-label", "Toggle light and dark mode");
  themeToggle.title = "Toggle theme";
  themeToggle.textContent = "◐";
  Object.assign(themeToggle.style, {
    position: "fixed", left: "20px", bottom: "20px", zIndex: "15",
    width: "40px", height: "40px", borderRadius: "50%", cursor: "pointer",
    border: "1px solid rgba(165,138,255,.5)", background: "var(--surface-2)",
    color: "var(--text)", fontSize: "18px", boxShadow: "0 8px 25px #0003"
  });
  document.body.appendChild(themeToggle);
  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("light-mode");
    themeToggle.textContent = document.body.classList.contains("light-mode") ? "☼" : "◐";
  });

  // Dynamic footer year
  const year = document.querySelector("#year");
  if (year) year.textContent = new Date().getFullYear();
});
