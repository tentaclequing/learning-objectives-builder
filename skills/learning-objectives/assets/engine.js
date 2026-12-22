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
  var MAX = 1000;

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
    return o;
  }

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
    var text = fill(R.text.managementObjective, { date: by || "(date)", role: clean(o.mRole), action: clean(o.mAction).replace(/^(to|whether to)\s+/i, "") });
    return { objective: text, test: R.text.managementTest, pass: R.text.managementPass };
  }

  function check(o, R) {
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

  function markdown(o, R) {
    var L = [], t = test(o, R), m = management(o, R), prior = own(R.priors, o.prior);
    function row(label, v) { if (clean(v)) { L.push("- **" + label + ":** " + clean(v)); } }
    L.push("# Learning objective", "", objective(o, R) || "(unfinished)", "");
    row("Why this standard", o.why); row("Limitations: not covered here", o.leftOut);
    if (prior) { row("Learners' experience", prior.label); L.push("- **Planning note:** " + prior.advice); }
    if (question(o, R)) { L.push("", "## As a question for learners", "", question(o, R), "", R.text.tryFirst); }
    if (t) {
      L.push("", "## Test for learners", "", "1. How sure are you that you can do this, from 0 to 10? Write it down.",
        "2. Try it: " + t.learner, "3. Compare what you did with the standard" + (t.criterion ? ": " + t.criterion : "") + ".");
      if (t.failure) { L.push("4. You need more practice if: " + t.failure + "."); }
      L.push("", "## Test for teachers", "", "**If they have learned it:** " + t.teacher, "");
      row("They need more practice if", t.failure); row("How they show it", t.how); row("Scoring", t.scoring);
      row("Does not count", t.notCount.join("; ")); if (t.twoCases) { L.push("- " + R.text.twoCases); }
      L.push("- " + R.text.oneResult);
    }
    if (o.adhd) {
      L.push("", "## ADHD-aware plan", "");
      if (!["firstStep", "earlyCheck", "feedback", "visible", "wayBack", "extras"].some(function (k) { return clean(o[k]); })) { L.push("(not filled in yet)"); }
      row("First small step", o.firstStep); row("First check that they are on track", o.earlyCheck); row("Feedback", o.feedback);
      row("Visible the whole time", o.visible); row("How to rejoin", o.wayBack); row("Distractions left out", o.extras);
    }
    if (o.management && !m) { L.push("", "## For management", "", "(not filled in yet)"); }
    if (m) {
      L.push("", "## For management", "", m.objective, "");
      managementRows(o, R).forEach(function (r) { row(r[0], r[1]); });
      L.push("", "**Test:** " + m.test, "", m.pass);
    }
    return L.join("\n") + "\n";
  }
  function managementRows(o, R) {
    var sure = own(R.confidence, o.mConfidence), basis = own(R.bases, o.mBasis);
    return [["Goal at stake", o.mGoal], ["If nobody acts", o.mInaction],
      ["Likelihood", clean(o.mLikelihood) + (clean(o.mLikelihood) && sure ? " (confidence: " + sure + ")" : "")],
      ["Cost of acting", clean(o.mCost) + (clean(o.mCost) && basis && o.mBasis !== "none" ? " (" + basis + ")" : "")],
      ["Source", o.mSource], ["Owner", o.mOwner], ["Measure", o.mMeasure], ["Review", date(o.mReview, R)]]
      .filter(function (r) { return clean(r[1]); });
  }

  return { normalise: normalise, clean: clean, parts: parts, objective: objective, question: question, test: test,
    management: management, managementRows: managementRows, check: check, suggest: suggest, markdown: markdown, date: date };
})();
if (typeof module === "object" && module.exports) { module.exports = LO_ENGINE; }
