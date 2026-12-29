(function () {
  "use strict";
  const KEY = "church-demo-1";
  let memory = null;
  window.Store = {
    load: function () {
      try {
        const saved = JSON.parse(localStorage.getItem(KEY));
        if (Array.isArray(saved)) return saved;
      } catch (e) {
        if (memory) return memory;
      }
      return memory || Church.sample();
    },
    save: function (list) {
      memory = list;
      try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { return false; }
      return true;
    },
    reset: function () {
      memory = null;
      try { localStorage.removeItem(KEY); } catch (e) { return false; }
      return true;
    }
  };
  window.el = function (tag, text, attrs) {
    const n = document.createElement(tag);
    if (text) n.textContent = text;
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    return n;
  };
  window.fillTimes = function (select, from, to, chosen) {
    for (let m = from; m <= to; m += 30) {
      const o = el("option", Church.clock(m), { value: m });
      if (m === chosen) o.selected = true;
      select.append(o);
    }
  };
  window.fillDays = function (select, chosen) {
    Church.days().forEach(function (d) {
      const o = el("option", Church.dayName(d), { value: d });
      if (d === chosen) o.selected = true;
      select.append(o);
    });
  };
})();
