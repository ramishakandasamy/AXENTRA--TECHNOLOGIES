const routes = [
  { path: "/", label: "Home", title: "Digital technology studio" },
  { path: "/services", label: "Services", title: "Our services" },
  { path: "/work", label: "Work", title: "Portfolio concepts" },
  { path: "/about", label: "About", title: "About us" },
  { path: "/contact", label: "Contact", title: "Contact us" },
];

function parseRoute(hash) {
  const path = (hash.replace(/^#/, "").split("?")[0] || "/").replace(/\/$/, "") || "/";
  return routes.some((route) => route.path === path) ? path : "/";
}

function navigate(path) {
  window.location.hash = path;
}
function makeBrief({ service, title, requirements }) {
  if (![service, title, requirements].every((value) => typeof value === "string" && value.trim())) {
    throw new Error("Please complete all project fields.");
  }
  return [
    "Project brief",
    "Service: " + service.trim(),
    "Project: " + title.trim(),
    "Requirements: " + requirements.trim(),
    "",
    "Generated locally from the AXENTRA TECHNOLOGIES demo. Not submitted.",
  ].join("\n");
}
function downloadBrief(brief) {
  const url = URL.createObjectURL(new Blob([brief], { type: "text/plain;charset=utf-8" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "project-brief.txt";
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const $ = (selector) => document.querySelector(selector);
const main = $("main"),
  dialog = $("dialog"),
  nav = $("#navlinks");
const theme = $('[title="Change theme"]'),
  menu = $(".menu");
const moon = theme.innerHTML,
  bars = menu.innerHTML;
const home = main.cloneNode(true);
const copy = (id) => document.getElementById(id).content.cloneNode(true);
let selectedService = "",
  brief = "";
$("footer p").textContent = "© " + new Date().getFullYear() + " AXENTRA TECHNOLOGIES";

function setTheme(dark) {
  document.body.classList.toggle("dark", dark);
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
  theme.innerHTML = dark ? $("#sun").innerHTML : moon;
  theme.ariaLabel = dark ? "Switch to light mode" : "Switch to dark mode";
  try {
    localStorage.setItem("axentra-theme", document.documentElement.style.colorScheme);
  } catch {}
}
try {
  setTheme(localStorage.getItem("axentra-theme") === "dark");
} catch {
  setTheme(false);
}
theme.onclick = () => setTheme(!document.body.classList.contains("dark"));

function setMenu(open) {
  nav.classList.toggle("open", open);
  menu.ariaExpanded = String(open);
  menu.ariaLabel = open ? "Close menu" : "Open menu";
  menu.innerHTML = open ? $("#cross").innerHTML : bars;
}
menu.onclick = () => setMenu(!nav.classList.contains("open"));
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") setMenu(false);
});
document.querySelectorAll("header a").forEach((a) => (a.onclick = () => setMenu(false)));
$(".skip-link").onclick = (e) => {
  e.preventDefault();
  main.focus();
};
$("footer button").onclick = () => window.scrollTo({ top: 0 });

function setupForm(form) {
  const reset = () => {
    brief = "";
    form.querySelectorAll('.status,button[type="button"]').forEach((el) => el.remove());
  };
  $("#interest").value = selectedService;
  form.oninput = reset;
  form.onsubmit = (e) => {
    e.preventDefault();
    reset();
    try {
      brief = makeBrief({
        service: $("#interest").value,
        title: $("#projectTitle").value,
        requirements: $("#requirements").value,
      });
      form.append(copy("ready"));
      form.querySelector('button[type="button"]').onclick = () => downloadBrief(brief);
    } catch (error) {
      const msg = document.createElement("p");
      msg.className = "status";
      msg.role = "alert";
      msg.textContent = error.message;
      form.append(msg);
    }
  };
}

dialog.onclick = (e) => {
  if (e.target.closest(".amber")) {
    selectedService = $("#dialogTitle").textContent;
    dialog.close();
    navigate("/contact");
  } else if (e.target === dialog || e.target.closest(".close")) dialog.close();
};

function render(initial = false) {
  const path = parseRoute(location.hash);
  document.title = routes.find((item) => item.path === path).title + " | AXENTRA TECHNOLOGIES";
  dialog.close();
  setMenu(false);
  for (const link of nav.querySelectorAll("a")) {
    if (link.hash === "#" + path) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  if (path === "/") main.replaceChildren(...home.cloneNode(true).childNodes);
  else main.replaceChildren(copy(path.slice(1) + "-page"));
  const explore = $(".heroactions button");
  if (explore) explore.onclick = () => $("#services").scrollIntoView();
  main.querySelectorAll(".service").forEach((button, index) => {
    button.onclick = () => {
      dialog.replaceChildren(copy("detail-" + index));
      dialog.showModal();
    };
  });
  const categories = [
    ["mobile", "design"],
    ["web", "ai"],
    ["web", "design"],
  ];
  const filters = main.querySelectorAll(".filter");
  filters.forEach(
    (button) =>
      (button.onclick = () => {
        const filter = button.dataset.filter;
        filters.forEach((item) => (item.ariaPressed = String(item === button)));
        main.querySelectorAll(".project").forEach((card, index) => {
          card.hidden = filter !== "all" && !categories[index].includes(filter);
        });
      }),
  );
  if ($("form")) setupForm($("form"));
  if (!initial) {
    window.scrollTo({ top: 0, behavior: "instant" });
    main.focus({ preventScroll: true });
  }
}
window.addEventListener("hashchange", () => render());
render(true);
