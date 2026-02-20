async function loadComponent(selector, path) {
  const el = document.querySelector(selector);
  if (!el) return;

  const res = await fetch(path);
  el.innerHTML = await res.text();
}

document.addEventListener("DOMContentLoaded", () => {
  loadComponent("#header", "/assets/components/header.html");
  loadComponent("#footer", "/assets/components/footer.html");
});