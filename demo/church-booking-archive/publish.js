(function () {
  "use strict";
  const f = document.getElementById("record");
  const out = document.getElementById("result");

  function kinds() {
    document.getElementById("alt-box").hidden = f.kind.value !== "picture";
    document.getElementById("transcript-box").hidden = f.kind.value !== "audio" && f.kind.value !== "film";
  }

  f.addEventListener("change", kinds);
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    const todo = Church.review({ title: f.title.value, about: f.about.value, kind: f.kind.value, alt: f.alt.value, transcript: f.transcript.value, people: f.people.value, maker: f.maker.value, licence: f.licence.checked });
    out.replaceChildren();
    out.className = "answer " + (todo.length ? "no" : "yes");
    if (!todo.length) {
      out.append(el("h2", "Ready to publish"), el("p", "In this demo nothing is saved or sent."));
    } else {
      out.append(el("h2", todo.length === 1 ? "One thing to do before publishing" : todo.length + " things to do before publishing"));
      const ul = el("ul");
      todo.forEach(function (t) {
        const li = el("li");
        li.append(el("a", t.text, { href: "#" + t.field }));
        ul.append(li);
      });
      out.append(ul);
    }
    out.focus();
  });
  kinds();
})();
