const page = document.documentElement;
const nav = document.querySelector("#principal");
const menu = document.querySelector(".menu-control");
const theme = document.querySelector(".theme-control");
const compact = matchMedia("(max-width: 740px)");
const dark = matchMedia("(prefers-color-scheme: dark)");

function setMenu(open) {
  nav.classList.toggle("is-open", open);
  menu.setAttribute("aria-expanded", String(open));
}

function setMenuSize() {
  if (!compact.matches && document.activeElement === menu) {
    nav.querySelector("a").focus();
  } else if (compact.matches && nav.contains(document.activeElement)) {
    menu.hidden = false;
    menu.focus();
  }
  setMenu(false);
  menu.hidden = !compact.matches;
}

function updateTheme() {
  const isDark = page.dataset.tema ? page.dataset.tema === "oscuro" : dark.matches;
  theme.setAttribute("aria-pressed", String(isDark));
  theme.title = isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro";
}

page.classList.add("js");
menu.addEventListener("click", event => {
  const open = menu.getAttribute("aria-expanded") !== "true";
  setMenu(open);
  if (open && event.detail === 0) nav.querySelector("a").focus();
});
nav.addEventListener("click", event => {
  if (event.target.closest("a") && compact.matches) {
    setMenu(false);
    if (nav.contains(document.activeElement)) menu.focus();
  }
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener("click", event => {
  if (!event.target.closest(".header") && menu.getAttribute("aria-expanded") === "true") setMenu(false);
});
compact.addEventListener("change", setMenuSize);
setMenuSize();
theme.hidden = false;
dark.addEventListener("change", updateTheme);
theme.addEventListener("click", () => {
  const value = theme.getAttribute("aria-pressed") === "true" ? "claro" : "oscuro";
  page.dataset.tema = value;
  try { localStorage.setItem("balko-tema", value); } catch {}
  updateTheme();
});
updateTheme();

const map = document.querySelector(".map");
if (map) {
  const locations = Array.from(document.querySelectorAll("[data-lugar]"), row => ({
    row,
    pin: map.querySelector(`[data-punto="${row.dataset.lugar}"]`),
  }));
  const touch = matchMedia("(hover: none)");
  let hovered;
  let focused;

  function updateHighlight() {
    const focusHighlight = touch.matches || focused?.row.matches(":focus-visible");
    const highlighted = hovered ?? (focusHighlight ? focused : undefined);
    for (const location of locations) {
      const active = location === highlighted;
      location.row.classList.toggle("is-active", active);
      location.pin.classList.toggle("is-active", active);
    }
  }

  for (const location of locations) {
    for (const target of [location.row, location.pin]) {
      target.addEventListener("pointerenter", () => {
        hovered = location;
        updateHighlight();
      });
      target.addEventListener("pointerleave", () => {
        if (hovered === location) hovered = undefined;
        updateHighlight();
      });
    }
    location.row.addEventListener("focus", () => {
      focused = location;
      updateHighlight();
    });
    location.row.addEventListener("blur", () => {
      focused = undefined;
      updateHighlight();
    });
  }
}

const form = document.querySelector("form.contact-form");
if (form) {
  const submit = form.querySelector("button[type=submit]");
  const status = form.querySelector(".form-status");
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (submit.disabled) return;
    submit.disabled = true;
    status.textContent = "Enviando consulta…";
    try {
      const response = await fetch(form.action, {
        method: "POST",
        body: new URLSearchParams(new FormData(form)),
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(25000),
      });
      const result = await response.json();
      status.textContent = result.message;
      if (response.ok && result.ok) form.reset();
    } catch {
      status.textContent = "No pudimos confirmar el envío. Puedes escribir a contacto@balko.cl.";
    } finally {
      submit.disabled = false;
    }
  });
}
