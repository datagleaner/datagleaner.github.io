(function () {
  "use strict";
  const f = document.getElementById("find");
  const items = Array.from(document.querySelectorAll("#records > li"));
  const count = document.getElementById("count");
  const texts = items.map(function (li) { return li.innerHTML.replace(/<[^>]+>/g, " ") + " " + li.dataset.words; });
  const start = new URLSearchParams(location.hash.slice(1));
  f.q.value = start.get("q") || "";
  ["theme", "kind"].forEach(function (k) {
    if (Array.from(f[k].options).some(function (o) { return o.value === start.get(k); })) f[k].value = start.get(k);
  });
  let timer = 0;

  function run() {
    let n = 0;
    items.forEach(function (li, i) {
      const ok = (!f.theme.value || li.dataset.theme === f.theme.value) && (!f.kind.value || li.dataset.kind === f.kind.value) && Church.matches(f.q.value, texts[i]);
      li.hidden = !ok;
      if (ok) n++;
    });
    count.textContent = n === 0 ? "No record fits. Try one word, or choose \u201cAll\u201d in both lists." : n + (n === 1 ? " record" : " records") + " of " + items.length;
    const p = new URLSearchParams();
    ["q", "theme", "kind"].forEach(function (k) { if (f[k].value.trim()) p.set(k, f[k].value.trim()); });
    history.replaceState(null, "", p.toString() ? "#" + p : location.pathname + location.search);
  }

  f.addEventListener("submit", function (e) { e.preventDefault(); run(); });
  f.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(run, 250); });
  f.addEventListener("reset", function () { setTimeout(run, 0); });
  f.hidden = false;
  run();
})();
