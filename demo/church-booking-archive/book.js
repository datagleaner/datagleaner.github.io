(function () {
  "use strict";
  const f = document.getElementById("ask");
  const status = document.getElementById("answer");
  const need = document.getElementById("need");
  let list = Store.load();

  fillDays(f.date, "2027-06-12");
  fillTimes(f.start, 480, 1290, 1080);
  fillTimes(f.end, 510, 1320, 1200);

  function wanted() {
    return { id: "new", title: f.title.value.trim(), activity: f.activity.value, choice: f.choice.value, date: f.date.value, start: Number(f.start.value), end: Number(f.end.value), status: "asked" };
  }

  function showNeed() {
    const a = Church.ACTIVITIES[f.activity.value];
    need.textContent = "We also keep " + a.before + " minutes before and " + a.after + " minutes after for setting up and clearing up." + (a.loud ? " Because this is loud, nothing else can happen in the building at the same time." : "");
  }

  function showDay() {
    const date = f.date.value;
    document.getElementById("dayname").textContent = Church.dayName(date);
    const body = document.getElementById("day");
    body.replaceChildren();
    const rows = list.filter(function (b) { return b.date === date && b.status === "confirmed"; }).sort(function (a, b) { return a.start - b.start; });
    if (!rows.length) {
      const tr = el("tr");
      tr.append(el("td", "Nothing is booked on this day.", { colspan: 3 }));
      body.append(tr);
    }
    rows.forEach(function (b) {
      const t = Church.times(b);
      const tr = el("tr");
      tr.append(el("th", Church.clock(b.start) + " to " + Church.clock(b.end), { scope: "row" }));
      tr.append(el("td", (b.activity === "service" ? b.title : "Booked") + ": " + Church.CHOICE_NAMES[b.choice]));
      tr.append(el("td", "In use " + Church.clock(t.from) + " to " + Church.clock(t.to)));
      body.append(tr);
    });
  }

  function reason(c) {
    const t = Church.times(c.with);
    const who = c.with.activity === "service" ? c.with.title : "Another booking";
    if (c.kind === "noise") return who + " runs from " + Church.clock(c.with.start) + " to " + Church.clock(c.with.end) + ", and one of the two is loud.";
    return who + " needs the " + c.spaces.map(function (s) { return Church.SPACES[s].toLowerCase(); }).join(" and the ") + " from " + Church.clock(t.from) + " to " + Church.clock(t.to) + ", with setting up and clearing up.";
  }

  function answer(moved) {
    const b = wanted();
    const r = Church.check(b, list);
    status.replaceChildren();
    status.className = "answer " + (r.ok ? "yes" : "no");
    if (r.ok) {
      status.append(el("h2", moved ? "Changed. This time is free" : "This time is free"));
      status.append(el("p", Church.CHOICE_NAMES[b.choice] + ", " + Church.dayName(b.date) + ", " + Church.clock(b.start) + " to " + Church.clock(b.end) + ". A person at the church decides on every request."));
      const send = el("button", "Send the request", { type: "button" });
      send.addEventListener("click", function () {
        b.id = "r" + Date.now();
        list = list.concat(b);
        const kept = Store.save(list);
        status.replaceChildren(el("h2", "Request sent. It is not confirmed yet", { tabindex: "-1" }));
        const p = el("p", kept ? "In this demo nothing leaves your browser. See it arrive on the " : "Your browser does not allow this page to remember it. Look at the ");
        p.append(el("a", "volunteer\u2019s desk", { href: "desk.html" }), ".");
        status.append(p);
        status.querySelector("h2").focus();
      });
      status.append(send);
      return;
    }
    status.append(el("h2", "This time does not work"));
    const ul = el("ul");
    if (r.problem) ul.append(el("li", r.problem));
    r.clashes.forEach(function (c) { ul.append(el("li", reason(c))); });
    status.append(ul);
    const options = Church.suggest(b, list, 3);
    if (!options.length) {
      if (b.end > b.start) status.append(el("p", "No free time of this length was found in the two sample weeks."));
      return;
    }
    status.append(el("p", "These times are free:"));
    const box = el("div", "", { class: "choices" });
    options.forEach(function (o) {
      const btn = el("button", Church.dayName(o.date) + ", " + Church.clock(o.start) + " to " + Church.clock(o.end), { type: "button", class: "plain" });
      btn.addEventListener("click", function () {
        f.date.value = o.date;
        f.start.value = o.start;
        f.end.value = o.end;
        showDay();
        answer(true);
        status.focus();
      });
      box.append(btn);
    });
    status.append(box);
  }

  f.addEventListener("submit", function (e) {
    e.preventDefault();
    const err = document.getElementById("title-error");
    const empty = !f.title.value.trim();
    err.hidden = !empty;
    if (empty) {
      f.title.setAttribute("aria-invalid", "true");
      f.title.focus();
      return;
    }
    f.title.removeAttribute("aria-invalid");
    answer(false);
  });
  f.addEventListener("change", function (e) {
    if (e.target === f.title) return;
    status.replaceChildren();
    status.className = "answer";
    showNeed();
    showDay();
  });
  showNeed();
  showDay();
})();
