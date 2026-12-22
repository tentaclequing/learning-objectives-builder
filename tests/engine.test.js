"use strict";
const test = require("node:test");
const assert = require("node:assert");
const { spawnSync } = require("node:child_process");
const path = require("node:path");
const base = path.join(__dirname, "..", "skills", "learning-objectives");
const R = require(base + "/assets/rules.js");
const E = require(base + "/assets/engine.js");

const good = { learners: "staff who cycle to work", prior: "new", kind: "perform", verb: "repair", what: "the inner tube",
  situation: "a bike with a flat tyre", help: "using a basic repair kit", criterion: "the tyre is still firm the next morning", testKind: "task", delay: "week",
  newCase: "a different bike with a flat tyre", failure: "the tyre is soft the next morning", leftOut: "brake repairs", notCount: ["confident"] };
const mgmt = { management: true, mRole: "the head of operations", mAction: "fund yearly refreshers", mDate: "2027-06-30", mGoal: "staff safety",
  mInaction: "skills fade between courses", mLikelihood: "3 in 10 staff", mConfidence: "low", mCost: "2 to 3 hours per person", mBasis: "estimated",
  mSource: "last year's records", mOwner: "the safety lead", mMeasure: "pass rate", mReview: "2027-12-01" };
const ids = (x) => E.check(E.normalise(x), R).map((f) => f.id);
const but = (x) => ids({ ...good, ...x });

test("a complete objective has no findings", () => { assert.deepEqual(ids(good), []); assert.deepEqual(ids({ ...good, ...mgmt }), []); });
test("sentence", () => assert.equal(E.objective(E.normalise(good), R),
  "Given a bike with a flat tyre, staff who cycle to work can repair the inner tube, using a basic repair kit, well enough that the tyre is still firm the next morning."));
test("tidies what people type", () => assert.equal(E.objective(E.normalise({ learners: "cooks", verb: "to chop", what: "an onion.", situation: "Given a knife", help: "none", criterion: "within 1 minute" }), R),
  "Given a knife, cooks can chop an onion, without help, within 1 minute."));
test("vague verbs", () => { for (const v of ["understand", "Know", "be aware of", "to appreciate", "understand how"]) assert.ok(but({ verb: v }).includes("vagueVerb"), v); });
test("no false alarm on similar verbs", () => { for (const v of ["seek feedback on", "acknowledge", "learnscape"]) assert.ok(!but({ verb: v }).includes("vagueVerb"), v); });
test("two actions", () => {
  assert.ok(but({ verb: "find and fix" }).includes("twoActions"));
  assert.ok(but({ what: "errors and explain the cause" }).includes("twoActions"));
  assert.ok(!but({ what: "nuts and bolts" }).includes("twoActions"));
});
test("test must match the objective", () => { assert.ok(but({ testKind: "recall" }).includes("recallMismatch")); assert.ok(!but({ testKind: "recall", kind: "remember" }).includes("recallMismatch")); });
test("test case must be new", () => assert.ok(but({ newCase: "Given a bike with a flat tyre" }).includes("sameCase")));
test("standards", () => {
  assert.ok(but({ criterion: "correctly" }).includes("looseStandard"));
  assert.ok(but({ criterion: "they feel confident" }).includes("feelingStandard"));
  assert.ok(but({ criterion: "80% are right" }).includes("percentWhy"));
});
test("management checks", () => {
  const m = (x) => ids({ ...good, ...mgmt, ...x });
  assert.ok(m({ mCost: "€5,000", mSource: "" }).includes("mMoney"));
  assert.ok(m({ mCost: "€5,000", mBasis: "none" }).includes("mMoney"));
  assert.ok(!m({ mCost: "€4,000 to €5,000" }).includes("mMoney"));
  assert.ok(m({ mLikelihood: "very likely" }).includes("mRiskWord"));
  assert.ok(!m({ mLikelihood: "likely (60 to 80%)" }).includes("mRiskWord"));
  assert.ok(m({ mLikelihood: "not known" }).includes("mUnknown"));
  assert.ok(m({ mInaction: "accidents rise by 20%", mLikelihood: "not known" }).includes("mRelative"));
  assert.ok(m({ mMeasure: "this training will increase revenue" }).includes("mCausal"));
  assert.ok(m({ mOwner: "The team" }).includes("mNobody"));
  assert.ok(m({ mReview: "2027-01-01" }).includes("mReviewEarly"));
});
test("optional modes stay silent when off", () => assert.ok(!ids({}).some((i) => /^m[A-Z]|FirstStep|EarlyCheck/.test(i))));
test("switched on but empty parts say so", () => {
  const text = E.markdown(E.normalise({ ...good, adhd: true, management: true }), R);
  assert.equal(text.match(/\(not filled in yet\)/g).length, 2);
  assert.ok(!E.markdown(E.normalise({ ...good, ...mgmt, adhd: true, firstStep: "x" }), R).includes("not filled in"));
});
test("the plan follows the order of a talk and leaves out empty stops", () => {
  const stops = (x) => E.plan(E.normalise(x), R).map((s) => s.id);
  assert.deepEqual(stops(good), ["open", "practise", "tryIt", "later"]);
  assert.deepEqual(stops({ ...good, ...mgmt }), ["open", "practise", "tryIt", "managers", "later"]);
  assert.deepEqual(stops({ ...good, newCase: "" }), ["open", "practise", "later"]);
  assert.deepEqual(stops({ ...good, delay: "now" }), ["open", "practise", "tryIt"]);
  assert.deepEqual(stops({}), []);
});
test("nothing people wrote gets lost in the plan", () => {
  const extra = { adhd: true, firstStep: "chalk mark", earlyCheck: "after patching", feedback: "bubbles", visible: "the goal", wayBack: "photos", extras: "history", why: "stranded" };
  for (const x of [{}, { newCase: "" }, { delay: "now" }, { delay: "" }, { earlyCheck: "" }]) {
    const o = E.normalise({ ...good, ...mgmt, ...extra, ...x });
    for (const text of [E.markdown(o, R), E.outline(o, R)]) {
      for (const f of ["learners", "verb", "what", "situation", "help", "criterion", "why", "newCase", "failure", "leftOut", "firstStep", "earlyCheck", "feedback", "visible", "wayBack", "extras", "mRole", "mAction", "mGoal", "mInaction", "mLikelihood", "mCost", "mSource", "mOwner", "mMeasure"])
        assert.ok(text.toLowerCase().includes(o[f].toLowerCase()), f + " " + JSON.stringify(x));
      assert.ok(!/\{\w+\}|undefined/.test(text));
    }
  }
});
test("managers are asked for a decision, not tested", () => {
  const ask = (x) => E.management(E.normalise({ ...good, ...mgmt, ...x }), R).ask;
  assert.equal(ask({}), "Ask the head of operations to decide by 30 June 2027 whether to fund yearly refreshers.");
  assert.equal(ask({ mDate: "", mAction: "whether to fund yearly refreshers" }), "Ask the head of operations to decide whether to fund yearly refreshers.");
});
test("suggestions", () => {
  assert.ok(E.suggest("analyz", "", R).includes("analyse"));
  assert.equal(E.suggest("", "judge", R)[0], "evaluate");
  assert.ok(E.suggest("de", "judge", R).includes("decide"));
  assert.deepEqual(E.suggest("zzz", "", R), []);
  assert.deepEqual(E.suggest("understand", "judge", R), R.vague.understand);
});
test("hostile or broken data is reduced to known plain fields", () => {
  const o = E.normalise(JSON.parse('{"__proto__":{"x":1},"verb":{"a":1},"what":"' + "a".repeat(5000) + '","evil":"x","notCount":"no","kind":"constructor","delay":"toString"}'));
  assert.equal(o.verb, ""); assert.equal(o.what.length, 1000); assert.equal(o.evil, undefined); assert.deepEqual(o.notCount, []);
  assert.doesNotThrow(() => { E.check(o, R); E.markdown(o, R); });
  assert.doesNotThrow(() => { E.normalise(null); E.normalise([]); E.check(E.normalise("x"), R); });
});
test("rules are consistent", () => {
  const vague = Object.keys(R.vague), all = new Set(R.kinds.flatMap((k) => k.verbs));
  for (const k of R.kinds) assert.equal(new Set(k.verbs).size, k.verbs.length, k.id);
  for (const v of vague) { assert.ok(!all.has(v), v); for (const a of R.vague[v]) assert.ok(all.has(a), v + " suggests unknown " + a); }
});
test("command line check", () => {
  const run = (x) => spawnSync(process.execPath, [base + "/scripts/check.js", "-"], { input: JSON.stringify(x), encoding: "utf8" });
  assert.equal(run(good).status, 0); assert.match(run(good).stdout, /## 3\. Try it/);
  assert.equal(run({ ...good, verb: "know" }).status, 1);
});
