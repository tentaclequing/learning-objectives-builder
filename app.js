/* Learning Objectives Builder: interface. All user text is inserted as text, never as HTML. */
(function () {
  "use strict";
  var R = LO_RULES, E = LO_ENGINE, S = LO_STRINGS, U = S.ui;
  var KEY = "learning-objectives-builder.v1", MAX_FILE = 2000000;
  var main = document.getElementById("main"), modeBar = main.querySelector(".mode"), statusBox = document.getElementById("status");
  var store = { objectives: [] }, canStore = true, dirty = false, visited = {}, statusTimer;

  /* ---------- helpers ---------- */
  function el(tag, attrs) {
    var n = document.createElement(tag), i;
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v === false || v == null) { return; }
      if (k === "on") { Object.keys(v).forEach(function (e) { n.addEventListener(e, v[e]); }); }
      else if (k === "text") { n.textContent = v; }
      else if (k === "value" || k === "checked") { n[k] = v; }
      else { n.setAttribute(k, v === true ? "" : v); }
    });
    for (i = 2; i < arguments.length; i++) { add(n, arguments[i]); }
    return n;
  }
  function add(n, c) {
    if (Array.isArray(c)) { c.forEach(function (x) { add(n, x); }); }
    else if (c != null && c !== "") { n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); }
  }
  function fill(t, v) { return t.replace(/\{(\w+)\}/g, function (a, k) { return k in v ? v[k] : a; }); }
  function button(label, fn, cls, hidden) {
    return el("button", { type: "button", "class": cls || "btn", on: { click: fn } }, label, hidden ? el("span", { "class": "hidden", text: " " + hidden }) : null);
  }
  function say(t) {
    clearTimeout(statusTimer); statusBox.textContent = "";
    setTimeout(function () { statusBox.textContent = t; }, 50);
    statusTimer = setTimeout(function () { statusBox.textContent = ""; }, 8000);
  }
  function newId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }

  /* ---------- storage ---------- */
  function wrap(raw) { var o = E.normalise(raw); o.id = newId(); return o; }
  function load() {
    try {
      var raw = JSON.parse(localStorage.getItem(KEY) || "{}");
      if (Array.isArray(raw.objectives)) {
        store.objectives = raw.objectives.map(function (x) { var o = wrap(x); if (x && /^[a-z0-9]{6,30}$/.test(x.id)) { o.id = x.id; } return o; });
      }
    } catch (e) { canStore = false; }
  }
  function save() {
    dirty = false;
    try { localStorage.setItem(KEY, JSON.stringify(store)); canStore = true; } catch (e) { canStore = false; }
    var s = document.getElementById("saved"); if (s) { s.textContent = canStore ? U.saved : U.saveFail; }
  }
  function find(id) { return store.objectives.filter(function (o) { return o.id === id; })[0]; }
  function create(raw) { var o = wrap(raw); store.objectives.unshift(o); save(); return o; }
  function download(name, text, type) {
    var url = URL.createObjectURL(new Blob([text], { type: type })), a = el("a", { href: url, download: name });
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }
  function exportJson(list) {
    download("learning-objectives.json", JSON.stringify({ version: 1, objectives: list.map(E.normalise) }, null, 2), "application/json");
  }
  function openFile(file) {
    if (!file) { return; }
    if (file.size > MAX_FILE) { say(U.importFail); return; }
    var r = new FileReader();
    r.onerror = function () { say(U.importFail); };
    r.onload = function () {
      var list;
      try {
        var raw = JSON.parse(r.result);
        list = Array.isArray(raw.objectives) ? raw.objectives : [raw];
        list = list.filter(function (x) { return x && typeof x === "object" && (typeof x.verb === "string" || typeof x.learners === "string"); }).slice(0, 200);
        if (!list.length) { throw new Error("empty"); }
      } catch (e) { say(U.importFail); return; }
      list.reverse().forEach(create); home(); say(fill(U.imported, { n: list.length }));
    };
    r.readAsText(file);
  }
  function copy(text) {
    function old() {
      var t = el("textarea", { value: text, "class": "offscreen" }), back = document.activeElement, ok = false;
      document.body.appendChild(t); t.select();
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      t.remove(); if (back) { back.focus(); } say(ok ? U.copied : U.copyFail);
    }
    if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(text).then(function () { say(U.copied); }, old); } else { old(); }
  }

  /* ---------- pages ---------- */
  function show(title, nodes, focus) {
    main.textContent = ""; add(main, [modeBar].concat(nodes)); /* the light and dark switch stays in place */
    document.title = title === U.app ? U.app : title + " | " + U.app;
    if (focus) { var h = main.querySelector("h1"); h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); window.scrollTo(0, 0); }
  }

  function home(focus) {
    var file = el("input", { type: "file", id: "file", accept: ".json,application/json", "class": "hidden", on: { change: function () { openFile(file.files[0]); file.value = ""; } } });
    var list = store.objectives.map(function (o) {
      var name = E.objective(o, R) || U.unfinished;
      return el("li", { "class": "item" }, E.goals(o).map(function (g) { return el("p", { text: E.objective(g, R) || U.unfinished }); }), el("div", { "class": "row" },
        el("a", { "class": "btn", href: "#edit/" + o.id + "/who" }, U.edit, el("span", { "class": "hidden", text: ": " + name })),
        el("a", { "class": "btn", href: "#result/" + o.id }, U.result, el("span", { "class": "hidden", text: ": " + name })),
        button(U.duplicate, function () { create(o); home(true); }, "btn quiet", name),
        button(U.remove, function () { if (confirm(U.confirmRemove)) { store.objectives = store.objectives.filter(function (x) { return x !== o; }); save(); home(true); } }, "btn quiet", name)));
    });
    show(U.app, [
      el("section", { "class": "hero" },
        el("h1", {}, U.homeTitle[0] + " ", el("span", { "class": "hl", text: U.homeTitle[1] }), " " + U.homeTitle[2]),
        el("p", { "class": "lead", text: U.homeLead }),
        el("div", { "class": "row" },
          button(U.start, function () { go("edit", create({ notCount: ["confident", "repeat"] }).id, "modes"); }, "btn main"),
          button(U.example, function () { go("result", create(S.example).id); }),
          el("label", { "class": "btn filebtn" }, file, U.open))),
      list.length ? el("section", {}, el("h2", { text: U.yours }), el("ul", { "class": "items" }, list),
        el("div", { "class": "row" }, button(U.saveAll, function () { exportJson(store.objectives); }),
          button(U.removeAll, function () { if (confirm(U.confirmAll)) { store.objectives = []; try { localStorage.removeItem(KEY); } catch (e) { canStore = false; } home(true); } }, "btn quiet"))) : null,
      el("div", { "class": "promise" }, el("p", {}, el("strong", { "class": "noai", text: U.noAi }), " " + U.noAiText), el("p", { text: canStore ? U.privacy : U.saveFail }))
    ], focus);
  }

  /* Progress counts answers, not pages visited. Optional questions and tick boxes are left out. */
  function counted(s) { return s.fields.filter(function (f) { return !f.optional && f.type !== "flag" && f.type !== "checks"; }); }
  function answered(o, f) {
    if (f.id === "mConfidence" && R.words.unknown.indexOf(E.clean(o.mLikelihood).toLowerCase()) > -1) { return true; }
    return !!E.clean(o[f.id]);
  }
  function stepDone(o, s) {
    var need = counted(s);
    if (need.length) { return need.every(function (f) { return answered(o, f); }); }
    return s.fields.some(function (f) { return f.type === "text" && answered(o, f); }) ||
      (s.id === "modes" && (!!(visited[o.id] || {}).modes || S.steps.some(function (x) { return counted(x).some(function (f) { return answered(o, f); }); })));
  }
  function stepsFor(o) { return S.steps.filter(function (s) { return !s.mode || o[s.mode]; }); }
  function go() { location.hash = Array.prototype.join.call(arguments, "/"); }

  function finding(f, link) {
    return el("li", { "class": "finding " + f.level }, el("strong", { "class": "tag", text: U[f.level] }), el("span", { text: f.message }), link || null);
  }

  /* The first objective has all steps. The others skip what belongs to the whole plan. */
  function goalSteps(o, i) {
    if (!i) { return stepsFor(o); }
    return stepsFor(o).map(function (s) {
      var c = {}; Object.keys(s).forEach(function (k) { c[k] = s[k]; });
      c.fields = s.fields.filter(function (f) { return E.GOAL.indexOf(f.id) > -1; }); c.less = c.fields.length < s.fields.length; return c;
    }).filter(function (s) { return s.fields.length; });
  }
  function editLink(o, step, i) { return "edit/" + o.id + "/" + step + (i ? "/" + i : ""); }

  function edit(plan, stepId, focus, goal) {
    var own = goal ? plan.more[goal - 1] : null, o = goal ? E.goal(plan, goal) : plan, seen = plan.id + (goal ? "-" + goal : "");
    var steps = goalSteps(plan, goal), at = Math.max(0, steps.map(function (s) { return s.id; }).indexOf(stepId)), step = steps[at];
    visited[seen] = visited[seen] || {};
    var preview = el("p", { "class": "sentence" }), notes = el("ul", { "class": "findings" }), notesBox = el("div", { "aria-live": "polite" }, notes), timer;

    var bar = el("progress", { id: "progress", max: "1", value: 0 }), barText = el("label", { "for": "progress" });
    function refresh() {
      var all = [].concat.apply([], goalSteps(plan, goal).map(counted)), n = all.filter(function (f) { return answered(o, f); }).length;
      bar.max = all.length; bar.value = n; barText.textContent = fill(U.progress, { done: n, total: all.length });
      steps.forEach(function (s, i) {
        var a = nav.querySelectorAll("a")[i], done = stepDone(o, s);
        a.classList.toggle("done", done);
        a.querySelector(".n").textContent = done ? "\u2713" : String(i + 1);
        a.querySelector(".state").textContent = done ? " (" + U.done + ")" : "";
      });
      preview.textContent = "";
      E.parts(o, R).forEach(function (p) {
        var blank = U.blanks[p.id];
        if (!p.text && !blank) { return; }
        add(preview, [p.before, p.text ? el("mark", { "class": "p-" + p.id, text: p.text }) : el("span", { "class": "blank", text: "(" + blank + ")" }), p.after]);
      });
      add(preview, ".");
    }
    /* While someone is still filling in a step, only comment on what they wrote, not on gaps. */
    function review() {
      var ids = step.fields.map(function (f) { return f.id; });
      notes.textContent = "";
      E.check(o, R).filter(function (f) { return !f.goal && ids.indexOf(f.field) > -1 && (!f.missing || visited[seen][step.id]); }).forEach(function (f) { add(notes, finding(f)); });
    }
    function changed() { dirty = true; if (own) { E.GOAL.forEach(function (f) { own[f] = o[f]; }); } refresh(); clearTimeout(timer); timer = setTimeout(function () { save(); review(); }, 500); }
    function leave(target) { clearTimeout(timer); visited[seen][step.id] = true; save(); location.hash = target; }

    var nav = el("nav", { "aria-label": U.steps, "class": "steps" }, el("ol", {}, steps.map(function (s, i) {
      return el("li", {}, el("a", { href: "#" + editLink(plan, s.id, goal), "aria-current": i === at ? "step" : null, "class": s.mode ? "extra" : null }, el("span", { "class": "n", text: String(i + 1) }), el("span", { "class": "name", text: s.short }), el("span", { "class": "hidden state" })));
    })));
    var last = at === steps.length - 1;
    show(step.title, [
      goal ? el("div", { "class": "same" }, el("p", {}, el("strong", { text: U.audience + ": " }), E.clean(plan.learners)), el("p", { "class": "note", text: U.sameAudience })) : null,
      el("div", {}, el("div", { "class": "progress" }, barText, bar, el("span", { "class": "note", text: U.progressNote })), nav),
      el("form", { "class": "card", novalidate: true, on: { submit: function (e) { e.preventDefault(); next(); } } },
        el("p", { "class": "kicker", text: fill(goal || plan.more.length ? U.goalStep : U.step, { g: goal + 1, n: at + 1, total: steps.length }) }),
        el("h1", { "class": "small", text: step.title }), step.lead ? el("p", { "class": "lead", text: step.lead }) : null,
        step.fields.map(function (f) { return field(o, f, changed); }),
        step.less ? el("p", { "class": "note", text: U.laterOnce }) : null,
        notesBox,
        el("div", { "class": "row ends" }, at ? button(U.back, function () { leave(editLink(plan, steps[at - 1].id, goal)); }) : goal ? button(U.toPlan, function () { leave("result/" + plan.id); }) : el("a", { "class": "btn", href: "#home", text: U.home }),
          el("button", { type: "submit", "class": "btn main", text: last ? U.finish : U.next }))),
      el("section", { "class": "preview", "aria-label": U.soFar }, el("h2", { "class": "kicker", text: U.soFar }), preview, el("p", { id: "saved", "class": "note", text: canStore ? U.saved : U.saveFail }))
    ], focus);
    function next() { var now = goalSteps(plan, goal), i = now.map(function (s) { return s.id; }).indexOf(step.id); leave(i === now.length - 1 ? "result/" + plan.id : editLink(plan, now[i + 1].id, goal)); }
    refresh(); review();
  }

  function field(o, f, changed) {
    var id = "f-" + f.id, hint = f.hint ? el("p", { "class": "hint", id: id + "-h", text: f.hint }) : null;
    var optional = f.optional ? el("span", { "class": "optional", text: " (" + U.optional + ")" }) : null;
    function set(v) { o[f.id] = v; changed(); }
    if (f.type === "flag") {
      return el("div", { "class": "field" }, el("label", { "class": "choice", "for": id },
        el("input", { type: "checkbox", id: id, checked: o[f.id], "aria-describedby": hint ? id + "-h" : null, on: { change: function (e) { set(e.target.checked); } } }), el("span", { text: f.label })), hint);
    }
    if (f.type === "radio" || f.type === "checks") {
      var src = R[f.options], opts = Array.isArray(src) ? src : Object.keys(src).map(function (k) { var v = src[k]; return { id: k, label: v.label || v }; });
      return el("fieldset", { "class": "field" + (opts.some(function (x) { return x.see; }) ? " wide" : "") }, el("legend", {}, f.label, optional), opts.map(function (x) {
        var many = f.type === "checks";
        return el("label", { "class": "choice" }, el("input", { type: many ? "checkbox" : "radio", name: id, value: x.id, checked: many ? o[f.id].indexOf(x.id) > -1 : o[f.id] === x.id,
          on: { change: function (e) {
            if (many) { set(e.target.checked ? o[f.id].concat(x.id) : o[f.id].filter(function (y) { return y !== x.id; })); }
            else { set(x.id); if (f.id === "kind") { document.dispatchEvent(new Event("kind")); } }
          } } }), el("span", {}, x.label, x.see ? el("small", { text: x.see }) : null));
      }));
    }
    var input = el("input", { type: f.type === "date" ? "date" : "text", id: id, value: o[f.id], maxlength: f.type === "date" ? null : "1000", autocomplete: "off", "aria-describedby": hint ? id + "-h" : null,
      on: { input: function () { set(input.value); if (f.type === "verb") { suggestions(); } } } });
    var box = el("div", { "class": "field" }, el("label", { "for": id }, f.label, optional), hint, input), group, all = false;
    if (f.type === "verb") {
      group = el("div", { "class": "verbs", role: "group", "aria-label": U.suggestions }); add(box, group); suggestions();
      document.addEventListener("kind", function listen() { if (!document.contains(group)) { document.removeEventListener("kind", listen); return; } all = false; suggestions(); });
    }
    function suggestions() {
      var exact = R.kinds.some(function (k) { return k.verbs.indexOf(input.value.trim().toLowerCase()) > -1; });
      var list = E.suggest(exact ? "" : input.value, o.kind, R), limit = all ? list.length : 16;
      group.textContent = "";
      if (!list.length) { add(group, el("p", { "class": "hint", text: U.noMatch })); return; }
      list.slice(0, limit).forEach(function (v) {
        add(group, el("button", { type: "button", "class": "verb", "aria-pressed": String(v === input.value.trim().toLowerCase()), on: { click: function () {
          input.value = v; set(v); suggestions();
          var again = Array.prototype.filter.call(group.querySelectorAll("button"), function (b) { return b.textContent === v; })[0]; (again || input).focus();
        } } }, v));
      });
      if (list.length > limit) { add(group, button(fill(U.more, { n: list.length }), function () { all = true; suggestions(); var b = group.querySelectorAll("button")[limit]; if (b) { b.focus(); } }, "verb more")); }
    }
    return box;
  }

  function result(o, focus) {
    var before = o.more.length; o.more = o.more.filter(function (g) { return !E.blankGoal(g); }); if (o.more.length < before) { save(); } /* added, but nothing written */
    var steps = stepsFor(o), empties = E.emptyParts(o), objective = E.objective(o, R), all = E.goals(o), several = all.length > 1;
    var found = E.check(o, R).filter(function (f) { return !empties.some(function (e) { return e.fields.indexOf(f.field) > -1; }); });
    var fixes = found.filter(function (f) { return f.level === "fix"; }), looks = found.filter(function (f) { return f.level !== "fix"; });
    function to(f, i) { var s = steps.filter(function (x) { return x.fields.some(function (y) { return y.id === f; }); })[0]; return "#" + editLink(o, s ? s.id : "who", i); }
    function entry(f) { return el("li", {}, several && f.level !== "fix" ? fill(U.goalN, { n: f.goal + 1 }) + ": " : null, f.message + " ", el("a", { href: to(f.field, f.goal) }, U.change, el("span", { "class": "hidden", text: ": " + f.message })), f.id === "noNewCase" ? " " + U.tryAppears : null); }
    function fold(title, body, cls) { return el("details", { "class": "fold " + (cls || "") }, el("summary", { text: title }), body); }
    function rows(list) { return el("dl", {}, list.map(function (r) { return el("div", {}, el("dt", { text: r[0] }), el("dd", { text: r[1] })); })); }
    function item(x) {
      if (x.type === "do") { return el("div", { "class": "act" }, el("p", { "class": "do", text: x.tag }), el("p", { "class": "big", text: x.main }), x.more.map(function (m) { return el("p", { text: m }); })); }
      if (x.type === "fold") { return fold(x.title, [x.rows.length ? rows(x.rows) : null, x.text ? el("p", { text: x.text }) : null]); }
      return x.type === "rows" ? [x.title ? el("h3", { text: x.title }) : null, rows(x.rows)] : el("p", { text: x.text });
    }
    var todo = empties.map(function (e) { return el("li", {}, U.emptyParts[e.id] + " ", el("a", { href: to(e.fields[0]) }, U.fillIn, el("span", { "class": "hidden", text: ": " + U.emptyParts[e.id] }))); }).concat(fixes.filter(function (f) { return !several || E.GOAL.indexOf(f.field) < 0; }).map(entry));
    var ready = !todo.length && !fixes.length && !!objective;
    function things(n) { return n === 1 ? U.toFix1 : fill(U.toFix, { n: n }); }
    function goalList() {
      var who = U.canAll.split("{who}");
      return [el("p", { "class": "lead" }, who[0], E.clean(o.learners) || el("a", { "class": "gap", href: to("learners"), text: U.gaps.learners }), who[1]), el("ol", { "class": "goals" }, all.map(function (g, i) {
        var part = {}, mine = fixes.filter(function (f) { return f.goal === i && E.GOAL.indexOf(f.field) > -1; });
        E.parts(g, R).forEach(function (p) { part[p.id] = p.text; });
        var rest = [part.help, part.criterion].filter(Boolean).join(", ");
        return el("li", {}, el("span", { "class": "n", "aria-hidden": "true", text: String(i + 1) }), el("div", {},
          part.task ? el("button", { type: "button", "class": "jump", text: part.task, on: { click: function () { var h = document.getElementById("goal" + i); h.focus({ preventScroll: true }); h.scrollIntoView(); } } }) : el("a", { "class": "gap jump", href: to("verb", i), text: U.gaps.task }),
          rest ? el("p", { text: rest.charAt(0).toUpperCase() + rest.slice(1) }) : null, mine.length ? fold(things(mine.length), el("ul", {}, mine.map(entry))) : null));
      }))];
    }
    function forget() { Object.keys(visited).forEach(function (k) { if (k.indexOf(o.id + "-") === 0) { delete visited[k]; } }); save(); }
    function tools(i, title) {
      return el("div", { "class": "row goaltools" }, el("a", { "class": "btn", href: "#" + editLink(o, "action", i) }, U.edit, el("span", { "class": "hidden", text: ": " + title })),
        i ? button(U.moveUp, function () { E.moveUp(o, i); forget(); result(o, true); say(U.moved); }, "btn", title) : null,
        button(U.removeGoal, function () { if (confirm(U.confirmGoal)) { E.removeGoal(o, i); forget(); result(o, true); say(U.removed); } }, "btn quiet", title));
    }
    /* Finished: the objective as a poster. Unfinished: its gaps are links to the questions. */
    var sentence = several ? goalList() : todo.length || !objective ? el("p", { "class": "say" }, E.parts(o, R).map(function (p) {
      var gap = { situation: "situation", learners: "learners", task: E.clean(o.verb) ? "what" : "verb", criterion: "criterion" }[p.id];
      return p.text ? [p.before, p.text, p.after] : gap ? [p.before, el("a", { "class": "gap", href: to(gap), text: U.gaps[p.id] }), p.after] : null;
    })) : el("p", { "class": "say", text: objective });
    var more = el("details", { "class": "menu" }, el("summary", { "class": "btn", text: U.moreActions }), el("div", {}, [
      [U.print, function () { window.print(); }],
      [U.download, function () { download("learning-objective.md", E.markdown(o, R), "text/markdown"); }],
      [U.save, function () { exportJson([o]); }]].map(function (a) { return button(a[0], function () { more.open = false; more.firstChild.focus(); a[1](); }, "menuitem"); })));
    more.addEventListener("keydown", function (e) { if (e.key === "Escape" && more.open) { more.open = false; more.firstChild.focus(); } });
    show(U.resultTitle, [
      el("section", { "class": "poster " + (ready ? "done" : "gaps") + (several ? " many" : "") }, el("h1", { text: U.poster }), sentence,
        todo.length ? el("div", { "class": "todo" }, el("p", {}, el("strong", { text: things(todo.length) })), el("ul", {}, todo.slice(0, 4)),
          todo.length > 4 ? fold(fill(U.showAll, { n: todo.length - 4 }), el("ul", {}, todo.slice(4))) : null) : null, ready ? el("span", { "class": "octo", "aria-hidden": "true", text: "\uD83D\uDC19" }) : null),
      el("div", { "class": "row tools" }, button(U.copyAll, function () { copy(E.outline(o, R)); }, "btn main"), el("a", { "class": "btn", href: "#edit/" + o.id + "/who", text: U.edit }), more),
      ready && all.length < E.MAX_GOALS ? el("section", { "class": "another" }, el("div", {}, el("h2", { text: U.another }), el("p", { text: all.length === E.MAX_GOALS - 1 ? U.oneMore : U.upTo })),
        button(U.addGoal, function () { o.more = o.more.concat(E.normalise({ more: [{ notCount: ["confident", "repeat"] }] }).more); save(); delete visited[o.id + "-" + o.more.length]; location.hash = editLink(o, "action", o.more.length); }, "btn main")) : null,
      looks.length ? fold(looks.length === 1 ? U.look1 : fill(U.look, { n: looks.length }), el("ul", {}, looks.map(entry)), "looks") : null,
      el("ol", { "class": "line" }, E.plan(o, R).map(function (s, i) {
        return el("li", { "class": "stop " + s.id }, el("span", { "class": "num", "aria-hidden": "true", text: String(i + 1) }), el("h2", s.id === "goal" ? { id: "goal" + s.goal, tabindex: "-1", text: s.title } : { text: s.title }),
          s.id === "goal" ? [el("p", { "class": "kick", text: fill(U.goalN, { n: s.goal + 1 }) }), s.parts.map(function (x) { return [el("h3", { text: x.title }), x.items.map(item)]; }), tools(s.goal, s.title)] : s.id === "managers" ? el("div", { "class": "boss" }, s.items.map(item)) : s.items.map(item));
      }))
    ], focus);
  }

  function route(focus) {
    var p = location.hash.slice(1).split("/"), o = find(p[1]);
    if (p[0] === "main") { return; }
    var goal = /^[1-9]$/.test(p[3]) ? +p[3] : 0;
    if (p[0] === "edit" && o && goal <= o.more.length) { edit(o, p[2], focus, goal); } else if (p[0] === "edit" && o) { result(o, focus); } else if (p[0] === "result" && o) { result(o, focus); } else { home(focus); }
  }
  document.querySelector(".skip").addEventListener("click", function (e) { e.preventDefault(); main.focus(); });
  window.addEventListener("hashchange", function () { statusBox.textContent = ""; route(true); });
  document.addEventListener("click", function (e) { var m = main.querySelector(".menu[open]"); if (m && !m.contains(e.target)) { m.open = false; } });
  /* Folded details belong on paper too. */
  window.addEventListener("beforeprint", function () { main.querySelectorAll(".fold:not([open])").forEach(function (d) { d.open = true; d.dataset.print = ""; }); });
  window.addEventListener("afterprint", function () { main.querySelectorAll("[data-print]").forEach(function (d) { d.open = false; delete d.dataset.print; }); });
  window.addEventListener("pagehide", function () { if (dirty) { save(); } });
  /* Another tab saved something: take it over, but keep what is being edited here. */
  window.addEventListener("storage", function (e) {
    if (e.key !== KEY && e.key !== null) { return; }
    var p = location.hash.slice(1).split("/"), mine = p[0] === "edit" ? find(p[1]) : null;
    store.objectives = []; load();
    if (mine) { var i = store.objectives.map(function (o) { return o.id; }).indexOf(mine.id); if (i > -1) { store.objectives[i] = mine; } else { store.objectives.unshift(mine); } }
    else { route(false); }
  });
  load(); route(false);
})();
