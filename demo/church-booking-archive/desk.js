(function () {
  "use strict";
  let list = Store.load();
  const say = document.getElementById("said");
  const f = document.getElementById("urgent");

  function describe(b) {
    return Church.CHOICE_NAMES[b.choice] + ", " + Church.dayName(b.date) + ", " + Church.clock(b.start) + " to " + Church.clock(b.end);
  }

  function done(text) {
    Store.save(list);
    draw();
    say.textContent = text;
    say.focus();
  }

  function button(text, label, action, plain) {
    const b = el("button", text, { type: "button", "aria-label": text + ": " + label });
    if (plain) b.className = "plain";
    b.addEventListener("click", action);
    return b;
  }

  function card(b) {
    const li = el("li", "", { class: "card" });
    li.append(el("h3", b.title));
    li.append(el("p", Church.ACTIVITIES[b.activity].name + ". " + describe(b) + "."));
    const r = Church.check(b, list);
    const acts = el("div", "", { class: "choices" });
    if (r.ok) {
      const rivals = list.filter(function (o) { return o.id !== b.id && o.status === "asked" && Church.clash(b, o); });
      li.append(el("p", rivals.length ? "Free, but " + rivals.map(function (o) { return o.title; }).join(" and ") + " asked for an overlapping time. You can only say yes to one." : "Free. No clash with confirmed bookings.", { class: "tag " + (rivals.length ? "wait" : "good") }));
      acts.append(button("Say yes", b.title, function () { b.status = "confirmed"; done(b.title + " is confirmed."); }));
    } else {
      li.append(el("p", "Clashes with " + (r.clashes.map(function (c) { return c.with.title + (c.kind === "noise" ? " (noise)" : ""); }).join(" and ") || "opening hours") + ". Offer another time:", { class: "tag bad" }));
      Church.suggest(b, list, 2).forEach(function (o) {
        acts.append(button("Move to " + Church.dayName(o.date) + ", " + Church.clock(o.start), b.title, function () {
          b.date = o.date;
          b.start = o.start;
          b.end = o.end;
          b.status = "confirmed";
          done(b.title + " is moved to " + describe(b) + ".");
        }));
      });
    }
    const moving = b.status === "move";
    acts.append(button(moving ? "Cancel this booking" : "Say no", b.title, function () { b.status = "declined"; done(b.title + (moving ? " is cancelled." : " is declined.")); }, true));
    li.append(acts);
    return li;
  }

  function fill(id, rows, empty) {
    const ul = document.getElementById(id);
    ul.replaceChildren();
    if (!rows.length) ul.append(el("li", empty));
    rows.forEach(function (b) { ul.append(card(b)); });
  }

  function draw() {
    fill("asked", list.filter(function (b) { return b.status === "asked"; }), "No requests are waiting.");
    fill("move", list.filter(function (b) { return b.status === "move"; }), "No booking needs a new time.");
    const body = document.getElementById("all");
    body.replaceChildren();
    list.filter(function (b) { return b.status === "confirmed"; }).sort(function (a, b) { return a.date.localeCompare(b.date) || a.start - b.start; }).forEach(function (b) {
      const tr = el("tr");
      tr.append(el("th", b.title, { scope: "row" }), el("td", Church.dayName(b.date)), el("td", Church.clock(b.start) + " to " + Church.clock(b.end)), el("td", Church.CHOICE_NAMES[b.choice]));
      body.append(tr);
    });
  }

  fillDays(f.date, "2027-06-12");
  fillTimes(f.start, 510, 1200, 660);
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    const start = Number(f.start.value);
    const s = { id: "u" + Date.now(), title: f.what.value, activity: "service", choice: "both", date: f.date.value, start: start, end: start + 60, status: "confirmed" };
    const other = list.find(function (o) { return o.activity === "service" && o.status === "confirmed" && Church.clash(s, o); });
    if (other) {
      say.textContent = "Not added. " + other.title + " is already at " + Church.clock(other.start) + " on that day.";
      say.focus();
      return;
    }
    const hit = Church.affected(s, list);
    const confirmed = hit.filter(function (b) { return b.status === "confirmed"; });
    confirmed.forEach(function (b) { b.status = "move"; });
    list = list.concat(s);
    done(s.title + " is added. " + (confirmed.length ? confirmed.length + (confirmed.length === 1 ? " booking needs" : " bookings need") + " a new time: " + confirmed.map(function (b) { return b.title; }).join(", ") + ". Nobody has been told yet." : "No confirmed booking is affected."));
  });
  document.getElementById("reset").addEventListener("click", function () {
    Store.reset();
    list = Church.sample();
    draw();
    say.textContent = "The sample is back to its first state.";
    say.focus();
  });
  draw();
})();
