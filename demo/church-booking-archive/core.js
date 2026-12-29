(function (root) {
  "use strict";
  const OPEN = 480;
  const CLOSE = 1320;
  const FIRST_DAY = "2027-06-07";
  const DAYS = 14;
  const SPACES = { nave: "Nave", chancel: "Chancel", room: "Meeting room", kitchen: "Kitchen" };
  const CHOICES = {
    nave: ["nave"],
    both: ["nave", "chancel"],
    room: ["room"],
    roomkitchen: ["room", "kitchen"],
    whole: ["nave", "chancel", "room", "kitchen"]
  };
  const CHOICE_NAMES = {
    nave: "Nave",
    both: "Nave and chancel",
    room: "Meeting room",
    roomkitchen: "Meeting room and kitchen",
    whole: "Whole church"
  };
  const ACTIVITIES = {
    meeting: { name: "Meeting or small group", before: 15, after: 15, loud: false },
    workshop: { name: "Class or heritage workshop", before: 30, after: 30, loud: false },
    exhibition: { name: "Exhibition", before: 60, after: 60, loud: false },
    concert: { name: "Concert or loud rehearsal", before: 120, after: 60, loud: true },
    party: { name: "Party or celebration", before: 60, after: 60, loud: true },
    service: { name: "Church service", before: 30, after: 30, loud: false }
  };

  function days() {
    const out = [];
    const start = Date.parse(FIRST_DAY + "T00:00:00Z");
    for (let i = 0; i < DAYS; i++) out.push(new Date(start + i * 86400000).toISOString().slice(0, 10));
    return out;
  }

  function dayName(iso) {
    return new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
  }

  function clock(minutes) {
    return String(Math.floor(minutes / 60)).padStart(2, "0") + ":" + String(minutes % 60).padStart(2, "0");
  }

  function make(id, title, activity, choice, date, start, end, status) {
    return { id: id, title: title, activity: activity, choice: choice, date: date, start: start, end: end, status: status };
  }

  function sample() {
    return [
      make("s1", "Sunday service", "service", "both", "2027-06-13", 600, 675, "confirmed"),
      make("s2", "Sunday service", "service", "both", "2027-06-20", 600, 675, "confirmed"),
      make("s3", "Midweek service", "service", "both", "2027-06-09", 600, 645, "confirmed"),
      make("s4", "Midweek service", "service", "both", "2027-06-16", 600, 645, "confirmed"),
      make("b1", "Toddler group", "meeting", "roomkitchen", "2027-06-08", 570, 690, "confirmed"),
      make("b2", "Toddler group", "meeting", "roomkitchen", "2027-06-15", 570, 690, "confirmed"),
      make("b3", "Stone carving taster", "workshop", "nave", "2027-06-12", 600, 780, "confirmed"),
      make("b4", "Choir concert", "concert", "both", "2027-06-12", 1140, 1260, "confirmed"),
      make("b5", "Local history talk", "workshop", "room", "2027-06-10", 1140, 1230, "confirmed"),
      make("p1", "Youth band rehearsal", "concert", "nave", "2027-06-17", 1080, 1200, "asked"),
      make("p2", "Craft circle", "meeting", "room", "2027-06-17", 1140, 1230, "asked"),
      make("p3", "Quilt exhibition", "exhibition", "nave", "2027-06-18", 600, 960, "asked")
    ];
  }

  function times(b) {
    const a = ACTIVITIES[b.activity];
    return { from: b.start - a.before, to: b.end + a.after };
  }

  function overlap(a1, a2, b1, b2) {
    return a1 < b2 && b1 < a2;
  }

  function clash(a, b) {
    if (a.date !== b.date) return null;
    const shared = CHOICES[a.choice].filter(function (s) { return CHOICES[b.choice].includes(s); });
    const ta = times(a);
    const tb = times(b);
    if (shared.length && overlap(ta.from, ta.to, tb.from, tb.to)) return { kind: "space", spaces: shared };
    const loud = ACTIVITIES[a.activity].loud || ACTIVITIES[b.activity].loud;
    if (loud && overlap(a.start, a.end, b.start, b.end)) return { kind: "noise", spaces: [] };
    return null;
  }

  function limits(b) {
    const t = times(b);
    if (b.end <= b.start) return "The finish time must be later than the start time.";
    if (t.from < OPEN) return "Setting up would begin at " + clock(t.from) + ". The building opens at " + clock(OPEN) + ".";
    if (t.to > CLOSE) return "Clearing up would end after " + clock(CLOSE) + ", when the building closes.";
    return "";
  }

  function check(b, all) {
    const problem = limits(b);
    const clashes = [];
    all.forEach(function (o) {
      if (o.id === b.id || o.status !== "confirmed") return;
      const c = clash(b, o);
      if (c) clashes.push({ with: o, kind: c.kind, spaces: c.spaces });
    });
    return { ok: !problem && !clashes.length, problem: problem, clashes: clashes };
  }

  function suggest(b, all, count) {
    const length = b.end - b.start;
    if (length <= 0) return [];
    const list = days();
    const at = list.indexOf(b.date);
    const found = [];
    for (let d = at; d < list.length && found.length < count; d++) {
      const free = [];
      for (let s = OPEN; s + length <= CLOSE; s += 30) {
        const t = Object.assign({}, b, { date: list[d], start: s, end: s + length });
        if (check(t, all).ok) free.push(t);
      }
      free.sort(function (x, y) { return Math.abs(x.start - b.start) - Math.abs(y.start - b.start) || x.start - y.start; });
      if (free.length && d === at) found.push.apply(found, free.slice(0, 2));
      else if (free.length) found.push(free[0]);
    }
    return found.slice(0, count);
  }

  function affected(service, all) {
    return all.filter(function (o) {
      return o.id !== service.id && o.activity !== "service" && (o.status === "confirmed" || o.status === "asked") && clash(service, o);
    });
  }

  const SAME = [["photo", "photograph", "picture", "image"], ["film", "video"], ["recording", "audio", "interview", "oral"], ["bell", "ringing"], ["mortar", "lime", "plaster"], ["sewing", "embroidery", "needlework", "stitch"], ["churchyard", "graveyard", "cemetery"], ["carving", "mason", "stone"]];

  function words(text) {
    return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").match(/[a-z0-9]+/g) || [];
  }

  function stem(word) {
    return word.length > 4 ? word.replace(/(ies|es|s)$/, "") : word.length > 3 ? word.replace(/s$/, "") : word;
  }

  function matches(query, text) {
    const have = words(text);
    return words(query).every(function (raw) {
      const w = stem(raw);
      const group = SAME.find(function (g) { return g.some(function (x) { return stem(x) === w; }); });
      const wanted = group ? group.map(stem).concat(w) : [w];
      return wanted.some(function (x) { return have.some(function (h) { return h.startsWith(x); }); });
    });
  }

  function review(r) {
    const todo = [];
    if (words(r.title).length < 2) todo.push({ field: "title", text: "Write a title of at least two words, so people can find the record." });
    if (words(r.about).length < 8) todo.push({ field: "about", text: "Say in a sentence or two what happened, where and when." });
    if (r.kind === "picture" && words(r.alt).length < 5) todo.push({ field: "alt", text: "Describe the picture for someone who cannot see it, in at least five words." });
    if (r.kind === "picture" && /^\s*(a |an )?(image|picture|photo|photograph) of\b/i.test(r.alt)) todo.push({ field: "alt", text: "Leave out \u201cpicture of\u201d. Screen readers say that already." });
    if ((r.kind === "audio" || r.kind === "film") && words(r.transcript).length < 10) todo.push({ field: "transcript", text: "Add the words that are spoken. People who cannot hear the recording need them." });
    if (!r.people) todo.push({ field: "people", text: "Say whether anyone can be recognised." });
    if (r.people === "unsure") todo.push({ field: "people", text: "Ask the people shown first. Keep this record as a draft until they have agreed in writing." });
    if (r.people === "child") todo.push({ field: "people", text: "Keep this as a draft. A child can be recognised, so the safeguarding lead must decide." });
    if (!r.maker) todo.push({ field: "maker", text: "Say who made it." });
    if (r.maker === "other") todo.push({ field: "maker", text: "Get the maker\u2019s written agreement to the open licence first." });
    if (!r.licence) todo.push({ field: "licence", text: "Tick the box to confirm the open licence. It cannot be taken back later." });
    return todo;
  }

  const api = { SPACES, CHOICES, CHOICE_NAMES, ACTIVITIES, OPEN, CLOSE, days, dayName, clock, sample, times, clash, check, suggest, affected, matches, review };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Church = api;
})(this);
