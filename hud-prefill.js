/* NTA checklist form: fill property details from the Property HUD ID.
   Public HUD/USDA property facts only (name, address, units, buildings). No contact data.
   Data: 256 JSON shards; shard = (h*31 + charCode) mod 2^32, mod 256, over the ID upper-cased with only letters/digits. */
(function () {
  var BASE = window.NTA_HUD_LOOKUP_BASE || "https://cdn.jsdelivr.net/gh/NSPIREtrainingapp/nta-hud-lookup@main/data/";
  var LABELS = {
    hud: "Property HUD ID", name: "Property Name", addr: "Property Address", city: "Property City",
    state: "Property State", zip: "Property ZIP", bldgs: "Total Buildings", units: "Total Units"
  };
  var cache = {};

  function norm(s) { return String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, ""); }
  function shard(k) {
    var h = 0;
    for (var i = 0; i < k.length; i++) h = (Math.imul(h, 31) + k.charCodeAt(i)) >>> 0;
    return ("0" + (h % 256).toString(16)).slice(-2);
  }
  function findInput(label) {
    var labels = document.querySelectorAll("label");
    for (var i = 0; i < labels.length; i++) {
      var t = labels[i].innerText.replace("*", "").trim();
      if (t.toLowerCase() === label.toLowerCase()) {
        var f = labels[i].htmlFor;
        var inp = f && (document.getElementById(f) || document.querySelector('[name="' + f + '"]'));
        if (!inp) {
          var wrap = labels[i].parentElement && labels[i].parentElement.closest(".form-builder--item, .form-group");
          inp = wrap && wrap.querySelector("input, textarea");
        }
        if (inp) return inp;
      }
    }
    return null;
  }
  function setVal(inp, v) {
    if (!inp || v === null || v === undefined || v === "") return false;
    var proto = inp.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, "value").set.call(inp, String(v));
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    inp.dispatchEvent(new Event("change", { bubbles: true }));
    inp.dispatchEvent(new Event("blur", { bubbles: true }));
    return true;
  }
  function note(hudInput, msg, ok) {
    var id = "nta-hud-note", n = document.getElementById(id);
    if (!n) { n = document.createElement("div"); n.id = id; n.style.cssText = "font-size:13px;margin-top:4px"; hudInput.insertAdjacentElement("afterend", n); }
    n.style.color = ok ? "#1a7f37" : "#555";
    n.textContent = msg;
  }
  function lookup(k) {
    var s = shard(k);
    if (!cache[s]) cache[s] = fetch(BASE + s + ".json").then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
    return cache[s].then(function (d) { return d[k] || null; });
  }
  var lastK = "";
  function run(hudInput) {
    var k = norm(hudInput.value);
    if (k.length < 5 || k === lastK) return;
    lastK = k;
    lookup(k).then(function (rec) {
      if (!rec) { note(hudInput, "We couldn't find that ID in HUD's public list. Please fill in the property details below.", false); return; }
      var f = {}; Object.keys(LABELS).forEach(function (key) { f[key] = findInput(LABELS[key]); });
      var vals = { name: rec[0], addr: rec[1], city: rec[2], state: rec[3], zip: rec[4], units: rec[5], bldgs: rec[6] };
      var filled = 0;
      Object.keys(vals).forEach(function (key) {
        var inp = f[key];
        if (inp && !inp.value.trim() && setVal(inp, vals[key])) filled++;
      });
      note(hudInput, filled ? "Found " + rec[0] + ". We filled in what HUD lists. Please check it and fill in anything blank." : "Found " + rec[0] + ".", true);
    }).catch(function () { /* lookup unavailable: the form still works as normal */ });
  }
  function attach() {
    var hud = findInput(LABELS.hud);
    if (!hud || hud.dataset.ntaHud) return !!hud;
    hud.dataset.ntaHud = "1";
    hud.addEventListener("blur", function () { run(hud); });
    hud.addEventListener("change", function () { run(hud); });
    return true;
  }
  var tries = 0, t = setInterval(function () { if (attach() || ++tries > 40) clearInterval(t); }, 500);
})();
