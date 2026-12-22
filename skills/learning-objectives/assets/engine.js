/* Learning Objectives Builder: logic without any interface. Runs in a browser and in Node.
   Nothing here reads files, uses the network or stores data. */
var LO_ENGINE = (function () {
  "use strict";

  var TEXT_FIELDS = ["learners", "prior", "kind", "verb", "what", "situation", "help", "criterion", "why",
    "testKind", "delay", "newCase", "failure", "leftOut",
    "firstStep", "earlyCheck", "feedback", "visible", "wayBack", "extras",
    "mRole", "mAction", "mDate", "mGoal", "mInaction", "mLikelihood", "mConfidence", "mSource",
    "mCost", "mBasis", "mOwner", "mMeasure", "mReview"];
  var FLAGS = ["adhd", "management", "twoCases"];
  /* A plan holds up to three objectives. The first one is stored in the plan itself, the others in "more" with only these fields.
     Everything else, such as the audience, belongs to the plan, so it is the same for all of them. */
  var GOAL = ["kind", "verb", "what", "situation", "help", "criterion", "why", "testKind", "newCase", "failure", "firstStep", "earlyCheck", "feedback", "notCount", "twoCases"];
  var MAX = 1000, MAX_GOALS = 3;

  function clean(v) {
    return String(v == null ? "" : v).replace(/\s+/g, " ").trim().replace(/[\s.,;:]+$/, "");
  }
  function escapeRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  function has(text, word) {
    return new RegExp("(^|[^\\p{L}\\p{N}])" + escapeRe(word) + "($|[^\\p{L}\\p{N}])", "iu").test(text);
  }
  function firstOf(text, words) {
    for (var i = 0; i < words.length; i++) { if (has(text, words[i])) { return words[i]; } }
    return "";
  }
  function fill(t, values) {
    return t.replace(/\{(\w+)\}/g, function (all, key) { return Object.prototype.hasOwnProperty.call(values, key) ? values[key] : all; });
  }
  function capital(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function own(map, key) { return Object.prototype.hasOwnProperty.call(map, key) ? map[key] : null; }

  /* Accept only known fields, as plain text of limited length. Used for saved and imported data. */
  function normalise(raw) {
    var o = {}, src = raw && typeof raw === "object" ? raw : {};
    TEXT_FIELDS.forEach(function (f) { o[f] = typeof src[f] === "string" ? src[f].slice(0, MAX) : ""; });
    FLAGS.forEach(function (f) { o[f] = src[f] === true; });
    o.notCount = Array.isArray(src.notCount) ? src.notCount.filter(function (x) { return typeof x === "string"; }).slice(0, 10) : [];
    o.more = Array.isArray(src.more) ? src.more.filter(function (x) { return x && typeof x === "object"; }).slice(0, MAX_GOALS - 1).map(function (x) {
      return pick(normalise({ notCount: x.notCount, twoCases: x.twoCases, kind: x.kind, verb: x.verb, what: x.what, situation: x.situation, help: x.help, criterion: x.criterion, why: x.why,
        testKind: x.testKind, newCase: x.newCase, failure: x.failure, firstStep: x.firstStep, earlyCheck: x.earlyCheck, feedback: x.feedback }));
    }) : [];
    return o;
  }
  function pick(o) { var g = {}; GOAL.forEach(function (f) { g[f] = o[f]; }); return g; }
  /* One objective of the plan, together with what it shares with the others. */
  function goal(o, i) {
    var v = {}, own1 = i ? o.more[i - 1] : o;
    Object.keys(o).forEach(function (k) { v[k] = o[k]; });
    GOAL.forEach(function (f) { v[f] = own1[f]; }); v.more = [];
    return v;
  }
  function goals(o) { return [goal(o, 0)].concat((o.more || []).map(function (x, i) { return goal(o, i + 1); })); }
  function blankGoal(g) { return !GOAL.some(function (f) { return typeof g[f] === "string" && clean(g[f]); }); }
  function setGoals(o, list) { GOAL.forEach(function (f) { o[f] = list[0][f]; }); o.more = list.slice(1); }
  function moveUp(o, i) { var l = goals(o).map(pick); l.splice(i - 1, 0, l.splice(i, 1)[0]); setGoals(o, l); }
  function removeGoal(o, i) { var l = goals(o).map(pick); l.splice(i, 1); setGoals(o, l); }

  function tidyVerb(v) { return clean(v).replace(/^(they\s+)?(can|will|to|be able to)\s+/i, ""); }
  function situation(v) { return clean(v).replace(/^given\s+/i, ""); }
  function help(v, R) {
    v = clean(v);
    if (!v) { return ""; }
    if (R.words.noHelp.indexOf(v.toLowerCase()) > -1) { return R.text.withoutHelp; }
    return startsWithPreposition(v, R) ? v : R.text.withHelp + " " + v;
  }
  function startsWithPreposition(v, R) { return R.words.directPreposition.indexOf(v.split(" ")[0].toLowerCase()) > -1; }
  function standard(v, R) {
    v = clean(v).replace(/^(well enough )?that\s+/i, "");
    if (!v) { return ""; }
    return startsWithPreposition(v, R) ? v : R.text.enough + " " + v;
  }
  function task(o) { return [tidyVerb(o.verb), clean(o.what)].filter(Boolean).join(" "); }

  /* The objective as labelled parts, so an interface can colour them and show gaps. */
  function parts(o, R) {
    return [
      { id: "situation", before: R.text.given + " ", text: situation(o.situation), after: ", " },
      { id: "learners", before: "", text: clean(o.learners), after: " " + R.text.can + " " },
      { id: "task", before: "", text: task(o), after: "" },
      { id: "help", before: ", ", text: help(o.help, R), after: "" },
      { id: "criterion", before: ", ", text: standard(o.criterion, R), after: "" }
    ];
  }
  function sentence(given, who, o, R) {
    var s = given ? R.text.given + " " + given + ", " + who : who;
    s += " " + R.text.can + " " + task(o);
    [help(o.help, R), standard(o.criterion, R)].forEach(function (x) { if (x) { s += ", " + x; } });
    return s;
  }
  function objective(o, R) {
    if (!clean(o.learners) || !task(o)) { return ""; }
    return capital(sentence(situation(o.situation), clean(o.learners), o, R)) + ".";
  }
  function question(o, R) {
    if (!task(o)) { return ""; }
    var h = help(o.help, R), t = task(o) + (h ? ", " + h : ""), s = situation(o.situation);
    return fill(s ? R.text.questionGiven : R.text.question, { situation: s, task: t });
  }
  function date(iso, R) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
    return m && R.months[+m[2] - 1] ? +m[3] + " " + R.months[+m[2] - 1] + " " + m[1] : "";
  }

  function test(o, R) {
    if (!task(o)) { return null; }
    var d = own(R.delays, o.delay), k = own(R.testKinds, o.testKind);
    var given = situation(o.newCase), lead = d ? d.phrase + ", " : "";
    function line(who) {
      var s = sentence(given, who, o, R);
      return capital(lead ? lead + s.charAt(0).toLowerCase() + s.slice(1) : s) + ".";
    }
    return {
      learner: line(R.text.you), teacher: line(R.text.they),
      failure: clean(o.failure), criterion: clean(o.criterion),
      how: k ? k.label : "", scoring: k ? k.teacher : "", twoCases: o.twoCases,
      notCount: o.notCount.map(function (id) { return own(R.notCount, id); }).filter(Boolean)
    };
  }

  function management(o, R) {
    if (!o.management || !clean(o.mRole) || !clean(o.mAction)) { return null; }
    var by = date(o.mDate, R);
    return { ask: fill(by ? R.text.managementAskBy : R.text.managementAsk, { date: by, role: clean(o.mRole), action: clean(o.mAction).replace(/^(to|whether to)\s+/i, "") }) };
  }

  function check(o, R) {
    return [].concat.apply([], goals(o).map(function (g, i) {
      return checkOne(g, R).filter(function (f) { return !i || GOAL.indexOf(f.field) > -1; }).map(function (f) { f.goal = i; return f; });
    }));
  }
  function checkOne(o, R) {
    var found = [];
    function add(id, values) {
      var c = R.checks[id];
      if (found.some(function (f) { return f.id === id; })) { return; }
      found.push({ id: id, level: c[0], field: c[1], message: fill(c[2], values || {}), missing: /^(m?No)[A-Z]/.test(id) || /^no[A-Z]/.test(id) });
    }
    var verb = tidyVerb(o.verb).toLowerCase(), what = clean(o.what), crit = clean(o.criterion), w;

    if (!clean(o.learners)) { add("noLearners"); }
    if (!o.kind) { add("noKind"); }
    if (!verb) { add("noVerb"); } else {
      if ((w = vague(verb, R))) { add("vagueVerb", { word: w, alternatives: R.vague[w].join(", ") }); }
      if (/\s(and|or)\s|[&,/+]/.test(verb) || secondVerb(what, R)) { add("twoActions"); }
    }
    if (!what) { add("noWhat"); } else if ((w = firstOf(what, R.words.everything))) { add("everything", { word: w }); }
    if (!clean(o.situation)) { add("noSituation"); }
    if (!crit) { add("noCriterion"); } else {
      if ((w = firstOf(crit, R.words.feelings))) { add("feelingStandard", { word: w }); }
      else if (crit.split(" ").length <= 4 && !/\d/.test(crit) && (w = firstOf(crit, R.words.looseStandard))) { add("looseStandard", { word: w }); }
      if (/\d\s?(%|percent|per cent)/i.test(crit) && !clean(o.why)) { add("percentWhy"); }
    }
    if (!o.testKind) { add("noTestKind"); } else if (o.testKind === "recall" && o.kind && o.kind !== "remember") { add("recallMismatch"); }
    if (!o.delay) { add("noDelay"); } else if (o.delay === "now") { add("testNow"); }
    if (!clean(o.newCase)) { add("noNewCase"); }
    else if (situation(o.newCase).toLowerCase() === situation(o.situation).toLowerCase()) { add("sameCase"); }
    if (!clean(o.failure)) { add("noFailure"); } else if (firstOf(o.failure, R.words.feelings)) { add("feelingFailure"); }
    if (!clean(o.leftOut)) { add("noLeftOut"); }

    if (o.adhd) {
      [["firstStep", "noFirstStep"], ["earlyCheck", "noEarlyCheck"], ["feedback", "noFeedback"], ["wayBack", "noWayBack"]]
        .forEach(function (p) { if (!clean(o[p[0]])) { add(p[1]); } });
    }
    if (o.management) { checkManagement(o, R, add); }
    return found;
  }

  function vague(verb, R) {
    return Object.keys(R.vague).filter(function (v) { return verb === v || verb.indexOf(v + " ") === 0; })[0] || "";
  }

  function secondVerb(what, R) {
    var m, re = /\band\s+([\p{L}-]+)(?=\s+\p{L})/giu;
    while ((m = re.exec(what))) {
      var word = m[1].toLowerCase(); word = own(R.spellings, word) || word;
      if (own(R.vague, word) || R.kinds.some(function (k) { return k.verbs.indexOf(word) > -1; })) { return true; }
    }
    return false;
  }

  function checkManagement(o, R, add) {
    [["mRole", "mNoRole"], ["mAction", "mNoAction"], ["mDate", "mNoDate"], ["mGoal", "mNoStake"], ["mInaction", "mNoInaction"],
      ["mLikelihood", "mNoLikelihood"], ["mCost", "mNoCost"], ["mOwner", "mNoOwner"], ["mMeasure", "mNoMeasure"], ["mReview", "mNoReview"]]
      .forEach(function (p) { if (!clean(o[p[0]])) { add(p[1]); } });
    var all = ["mAction", "mGoal", "mInaction", "mLikelihood", "mCost", "mMeasure"].map(function (f) { return clean(o[f]); }).join(". ");
    var like = clean(o.mLikelihood), w;
    if (like) {
      if (firstOf(like, R.words.unknown)) { add("mUnknown"); }
      else {
        if (!/\d/.test(like) && (w = firstOf(like, R.words.risk))) { add("mRiskWord", { word: w }); }
        if (!o.mConfidence) { add("mConfidence"); }
      }
    }
    if (new RegExp(R.patterns.money, "i").test(all) && (!clean(o.mSource) || !o.mBasis || o.mBasis === "none")) { add("mMoney"); }
    if (all.split(". ").some(function (s) { return new RegExp(R.patterns.relative, "i").test(s) && !new RegExp(R.patterns.baseline, "i").test(s); })) { add("mRelative"); }
    if (new RegExp(R.patterns.causal, "i").test(all)) { add("mCausal"); }
    var owner = clean(o.mOwner).toLowerCase();
    if (owner && R.words.nobody.indexOf(owner) > -1) { add("mNobody", { word: owner }); }
    if (o.mDate && o.mReview && o.mReview < o.mDate) { add("mReviewEarly"); }
  }

  /* Suggestions for the verb field: alternatives for a vague verb, otherwise what matches the typed text, chosen kind first. */
  function suggest(typed, kind, R) {
    var q = tidyVerb(typed).toLowerCase(), out = [], w = vague(q, R);
    if (w) { return R.vague[w].slice(); }
    Object.keys(R.spellings).forEach(function (us) { if (q && us.indexOf(q) === 0) { q = R.spellings[us].slice(0, Math.max(q.length, 1)); } });
    R.kinds.slice().sort(function (a, b) { return (b.id === kind) - (a.id === kind); }).forEach(function (k) {
      if (!q && kind && k.id !== kind) { return; }
      k.verbs.forEach(function (v) { if ((!q || v.indexOf(q) === 0) && out.indexOf(v) < 0) { out.push(v); } });
    });
    return out;
  }

  /* The plan in the order of a talk or lesson. A stop without content is left out.
     Items: "do" = the audience does something, "rows" = notes for whoever leads it, "fold" = details, "text" = a remark. */
  function plan(o, R) {
    var P = R.plan, all = goals(o), several = all.length > 1, plans = all.map(function (g, i) { return planOne(g, R, i, several); });
    if (!several) { return plans[0]; }
    function get(i, id) { var s = plans[i].filter(function (x) { return x.id === id; })[0]; return s ? s.items : []; }
    var out = [], later = get(0, "later")[0] || get(1, "later")[0] || (all[2] ? get(2, "later")[0] : null), asks = [];
    all.forEach(function (g, i) { if (question(g, R)) { asks.push((i + 1) + ". " + question(g, R)); } });
    var open = (asks.length ? [{ type: "do", tag: P.ask, main: P.sureAll, more: asks }] : []).concat(get(0, "open").filter(function (x) { return x.type === "rows"; }));
    if (open.length) { out.push({ id: "open", title: P.open, items: open }); }
    all.forEach(function (g, i) {
      var parts = ["practise", "tryIt"].map(function (id) { return { title: P[id], items: get(i, id) }; }).filter(function (x) { return x.items.length; });
      out.push({ id: "goal", goal: i, title: capital(task(g)) || P.unnamed, parts: parts });
    });
    if (get(0, "managers").length) { out.push({ id: "managers", title: P.managers, items: get(0, "managers") }); }
    if (later) {
      var need = all.filter(function (g) { return clean(g.failure); }).map(function (g) { return [capital(task(g)) || P.unnamed, capital(clean(g.failure))]; }), folds = [];
      all.forEach(function (g, i) { get(i, "later").forEach(function (x) { if (x.type === "fold") { folds.push({ type: "fold", title: x.title + ": " + task(g), rows: x.rows, text: x.text }); } }); });
      out.push({ id: "later", title: P.later, items: [{ type: "do", tag: later.tag, main: P.stillAll, more: [P.others] }, need.length ? { type: "rows", title: P.moreTitle, rows: need } : null].concat(folds, { type: "text", text: R.text.oneResult }).filter(Boolean) });
    }
    return out;
  }
  function planOne(o, R, index, several) {
    var P = R.plan, stops = [], doing = task(o), h = help(o.help, R), full = doing + (h ? ", " + h : "");
    var s = situation(o.situation), fresh = situation(o.newCase), t = test(o, R), m = management(o, R);
    var prior = own(R.priors, o.prior), d = own(R.delays, o.delay), later = !!(doing && d && o.delay !== "now");
    function rows(list) {
      list = list.filter(function (r) { return clean(r[1]); }).map(function (r) { return [r[0], capital(clean(r[1])) + (/\.\s*$/.test(r[1]) ? "." : "")]; });
      return list.length ? { type: "rows", rows: list } : null;
    }
    function act(tag, main, more) { return { type: "do", tag: tag, main: main, more: (more || []).filter(Boolean) }; }
    function put(key, text) { return clean(text) ? fill(P[key], { text: clean(text) }) : ""; }
    function stop(id, items) { items = items.filter(Boolean); if (items.length) { stops.push({ id: id, title: P[id], items: items }); } }
    var scoring = t ? { type: "fold", title: P.scoring, rows: (rows([[P.how, t.how], [P.score, t.scoring], [P.notCount, t.notCount.join("; ")], [P.why, o.why]]) || { rows: [] }).rows, text: later ? "" : R.text.oneResult } : null;
    var tries = !!(doing && fresh), early = clean(o.earlyCheck);

    stop("open", [doing ? act(P.ask, question(o, R), [P.sure]) : null, rows([[P.leftOut, o.leftOut]].concat(several && o.adhd ? [[P.visible, o.visible], [P.wayBack, o.wayBack], [P.extras, o.extras]] : []))]);
    stop("practise", [
      doing ? act(P.together, s ? fill(P.given, { situation: s, task: full }) : capital(full) + ".", [o.adhd ? put("firstStep", o.firstStep) : ""]) : null,
      rows([[P.support, prior && !index ? prior.advice : ""]]),
      o.adhd && early ? act(P.earlyCheck, capital(early) + ".", [clean(o.feedback) ? P.feedback + ": " + clean(o.feedback) + "." : ""]) : null,
      o.adhd ? rows([[P.feedback, early ? "" : o.feedback]].concat(several ? [] : [[P.visible, o.visible], [P.wayBack, o.wayBack], [P.extras, o.extras]])) : null]);
    stop("tryIt", tries ? [
      act(P.alone, fill(P.now, { situation: fresh, task: full }), [put("compare", o.criterion), o.twoCases ? R.text.twoCases : "", later ? "" : put("more", o.failure)]), scoring] : []);
    var facts = m ? rows(managementRows(o, R)) : null;
    if (facts) { facts.title = P.know; }
    stop("managers", m ? [act(P.askManagers, m.ask), facts, { type: "text", text: R.text.managementTip }] : []);
    stop("later", later ? [act(P.again + " " + d.label.charAt(0).toLowerCase() + d.label.slice(1), P.still, [P.another, put("more", o.failure)]), tries ? null : scoring, { type: "text", text: R.text.oneResult }] : []);
    return stops;
  }

  /* Parts that are switched on, but have no answers at all. */
  function emptyParts(o) {
    var all = goals(o);
    function none(list) { return !all.some(function (g) { return list.some(function (f) { return clean(g[f]); }); }); }
    return [["adhd", ["firstStep", "earlyCheck", "feedback", "visible", "wayBack", "extras"]],
      ["management", TEXT_FIELDS.filter(function (f) { return /^m[A-Z]/.test(f); })]]
      .filter(function (p) { return o[p[0]] && none(p[1]); }).map(function (p) { return { id: p[0], fields: p[1] }; });
  }

  /* The plan as text: Markdown for a file, or a plain outline for slides and notes. */
  function write(o, R, md) {
    var P = R.plan, all = goals(o), title = all.length > 1 ? P.titles : P.title;
    var L = [md ? "# " + title : title, ""].concat(all.map(function (g, i) { return (all.length > 1 ? (i + 1) + ". " : "") + (objective(g, R) || P.unfinished); }));
    function strong(s) { return md ? "**" + s + "**" : s; }
    function line(s) { L.push("- " + s); }
    function row(r) { line(strong(r[0] + ":") + " " + r[1]); }
    plan(o, R).forEach(function (s, i) {
      L.push("", (md ? "## " : "") + (i + 1) + ". " + s.title, ""); if (!md) { L.pop(); }
      (s.parts || [{ items: s.items }]).forEach(function (part, n) {
        if (part.title) { if (md && n) { L.push(""); } L.push(md ? "### " + part.title : part.title); if (md) { L.push(""); } }
        part.items.forEach(function (x) {
        if (x.type === "do") { line(strong(x.tag + ":") + " " + x.main); x.more.forEach(line); }
        else { if (x.title && x.type === "rows") { line(x.title + ":"); } (x.rows || []).forEach(row); if (x.text) { line(x.text); } }
        });
      });
    });
    emptyParts(o).forEach(function (e) { L.push("", strong(R.plan[e.id] + ":") + " " + P.empty); });
    return L.join("\n") + "\n";
  }
  function markdown(o, R) { return write(o, R, true); }
  function outline(o, R) { return write(o, R, false); }
  function managementRows(o, R) {
    var sure = own(R.confidence, o.mConfidence), basis = own(R.bases, o.mBasis);
    return [["Goal at stake", o.mGoal], ["If nobody acts", o.mInaction],
      ["Likelihood", clean(o.mLikelihood) + (clean(o.mLikelihood) && sure ? " (confidence: " + sure + ")" : "")],
      ["Cost of acting", clean(o.mCost) + (clean(o.mCost) && basis && o.mBasis !== "none" ? " (" + basis + ")" : "")],
      ["Source", o.mSource], ["Who follows up", o.mOwner], ["How you’ll know it worked", o.mMeasure], ["Review", date(o.mReview, R)]]
      .filter(function (r) { return clean(r[1]); });
  }

  return { GOAL: GOAL, MAX_GOALS: MAX_GOALS, goal: goal, goals: goals, blankGoal: blankGoal, moveUp: moveUp, removeGoal: removeGoal,
    normalise: normalise, clean: clean, parts: parts, objective: objective, question: question, test: test,
    management: management, managementRows: managementRows, check: check, suggest: suggest, plan: plan, emptyParts: emptyParts, markdown: markdown, outline: outline, date: date };
})();
if (typeof module === "object" && module.exports) { module.exports = LO_ENGINE; }
