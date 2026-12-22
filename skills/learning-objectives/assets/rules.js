/* Learning Objectives Builder: shared rules (English).
   Used by the web app and by the agent skill. To translate, copy this file and change the text. */
var LO_RULES = {
  version: 1,
  language: "en",

  /* Kinds of doing. The user picks the kind. It is never guessed from the verb,
     because published verb lists disagree about which level a verb belongs to. */
  kinds: [
    { id: "remember", label: "Remember facts or steps", see: "They produce a fact, term or step from memory.",
      verbs: ["name", "list", "recall", "state", "label", "define", "recite", "quote", "match", "recognise", "locate", "spell", "enumerate", "record"] },
    { id: "explain", label: "Explain an idea", see: "They put it into their own words, or give their own example.",
      verbs: ["explain", "summarise", "paraphrase", "describe", "illustrate", "translate", "interpret", "clarify", "give an example of", "restate", "outline", "demonstrate why", "report", "teach back"] },
    { id: "use", label: "Use a method", see: "They carry out a method on a case they have not seen before.",
      verbs: ["apply", "calculate", "solve", "use", "complete", "carry out", "configure", "convert", "estimate", "prepare", "schedule", "implement", "document", "look up", "fill in", "measure", "code", "query", "process", "set up"] },
    { id: "analyse", label: "Analyse a situation", see: "They take a case apart and show how the parts connect.",
      verbs: ["analyse", "compare", "diagnose", "troubleshoot", "distinguish", "categorise", "classify", "trace", "investigate", "inspect", "identify", "find", "predict", "infer", "test", "map", "audit", "break down", "contrast", "detect", "sort", "examine"] },
    { id: "judge", label: "Judge or decide", see: "They choose, and defend the choice against criteria.",
      verbs: ["evaluate", "justify", "prioritise", "rank", "recommend", "choose", "decide", "assess", "critique", "defend", "verify", "approve", "reject", "rate", "select", "review", "weigh up", "fact-check", "argue for", "score"] },
    { id: "create", label: "Make something new", see: "They produce something that did not exist before.",
      verbs: ["write", "design", "build", "draft", "plan", "create", "compose", "develop", "draw", "construct", "propose", "revise", "adapt", "produce", "formulate", "combine", "redesign", "edit", "prototype", "devise"] },
    { id: "perform", label: "Do something practical", see: "They use their body or tools while someone, or a recording, can watch.",
      verbs: ["perform", "operate", "assemble", "calibrate", "repair", "install", "handle", "adjust", "demonstrate", "position", "clean", "drive", "cut", "lift", "play", "cook", "administer", "dismantle", "replace", "secure", "sew", "steer"] },
    { id: "people", label: "Work with people", see: "They do it with another person, in a real or practised conversation.",
      verbs: ["negotiate", "present", "interview", "facilitate", "mediate", "give feedback on", "ask", "respond to", "coach", "persuade", "brief", "delegate", "advise", "de-escalate", "consult", "lead", "debate", "refer", "greet", "hand over", "agree"] },
    { id: "reflect", label: "Direct their own learning or behaviour", see: "They make a choice about their own practice and leave a trace of it: a plan, a log, a changed habit.",
      verbs: ["set a goal for", "monitor", "reflect on", "self-assess", "plan", "track", "commit to", "adjust", "ask for help with", "log", "practise", "volunteer for", "speak up about", "pause", "seek feedback on", "keep"] }
  ],

  spellings: { analyze: "analyse", summarize: "summarise", categorize: "categorise", prioritize: "prioritise", recognize: "recognise", practice: "practise" },

  /* Words that name something nobody can see. */
  vague: {
    "understand": ["explain", "predict", "compare"],
    "know": ["recall", "name", "use"],
    "learn": ["apply", "explain", "perform"],
    "appreciate": ["justify", "describe", "choose"],
    "be aware of": ["identify", "describe", "respond to"],
    "be familiar with": ["locate", "use", "describe"],
    "become familiar with": ["locate", "use", "describe"],
    "grasp": ["explain", "apply", "illustrate"],
    "comprehend": ["summarise", "explain", "interpret"],
    "internalise": ["apply", "commit to", "demonstrate"],
    "realise": ["explain", "identify", "predict"],
    "believe": ["justify", "argue for", "choose"],
    "explore": ["compare", "investigate", "test"],
    "think about": ["evaluate", "compare", "reflect on"],
    "get to know": ["describe", "locate", "use"],
    "see": ["identify", "distinguish", "describe"],
    "feel": ["choose", "volunteer for", "speak up about"],
    "gain insight into": ["explain", "analyse", "compare"],
    "have knowledge of": ["recall", "explain", "use"],
    "improve": ["revise", "adjust", "measure"],
    "master": ["perform", "solve", "produce"],
    "cover": ["explain", "apply", "compare"]
  },

  words: {
    looseStandard: ["well", "correctly", "properly", "good", "appropriately", "accurately", "effectively", "successfully", "adequately", "efficiently", "right"],
    feelings: ["confident", "confidence", "comfortable", "satisfied", "enjoy", "enjoyed"],
    everything: ["everything", "all about", "all aspects"],
    risk: ["likely", "unlikely", "rare", "rarely", "probable", "probably", "possible", "possibly", "high risk", "low risk", "medium risk", "often", "frequently"],
    unknown: ["not known", "unknown", "we do not know", "we don't know"],
    nobody: ["the team", "team", "everyone", "everybody", "all", "all of us", "we", "us", "tbd", "management"],
    directPreposition: ["within", "in", "with", "without", "at", "to", "by", "on", "under", "before", "using", "from"],
    noHelp: ["none", "nothing", "no", "no help", "nothing at all"]
  },

  patterns: {
    money: "[€$£¥]\\s?\\d|\\d[\\d.,]*\\s?(€|eur\\b|euros?\\b|usd\\b|dollars?\\b|gbp\\b|pounds?\\b|chf\\b|k\\b|million\\b|billion\\b)|\\broi\\b|return on investment",
    relative: "\\d+\\s?(%|percent|per cent)\\s?(more|less|higher|lower|fewer|increase|decrease|drop|rise)|(increas|reduc|decreas|cut|rais|ris|rose|fall|fell|drop|boost|grow|grew)\\w*\\s+(\\w+\\s+){0,4}by\\s+\\d+\\s?(%|percent|per cent)",
    baseline: "\\bfrom\\s+\\d|\\bbaseline\\b|\\bout of\\b|\\d+\\s+(in|of)\\s+(\\w+\\s+){0,3}\\d+",
    causal: "\\b(training|course|session|workshop|lesson|talk|presentation)\\b[^.]*\\bwill\\b[^.]*\\b(increase|raise|boost|reduce|cut|save|grow|improve|prevent|double)\\b"
  },

  priors: {
    new: { label: "New to this", advice: "New learners do better with more support. Plan a worked example before they try it alone." },
    mixed: { label: "A mix", advice: "Make the worked example optional, so people who already know the basics can go straight to the task." },
    experienced: { label: "Experienced", advice: "Too much guidance can slow experienced learners down. Start with the problem and keep help on request." }
  },

  delays: {
    now: { label: "Straight after teaching", phrase: "Straight after teaching" },
    day: { label: "The next day", phrase: "The next day" },
    week: { label: "After a week", phrase: "After a week" },
    month: { label: "After a month", phrase: "After a month" },
    real: { label: "Next time it comes up for real", phrase: "The next time it comes up for real" }
  },

  testKinds: {
    recall: { label: "Answer from memory or pick the right answer", teacher: "Score against an answer key." },
    explain: { label: "Explain it, spoken or written", teacher: "Score the explanation against the standard, point by point." },
    task: { label: "Do the task with a new example", teacher: "Score the result against the standard with a short rubric." },
    product: { label: "Make something that can be inspected", teacher: "Inspect the finished piece against the standard with a short rubric." },
    observe: { label: "Be watched doing it", teacher: "Watch without prompting, and tick off the standard as you see it." }
  },

  notCount: {
    confident: "Feeling confident",
    repeat: "Repeating the example used in teaching",
    recognise: "Recognising the answer when shown it",
    helped: "Getting there with hints that were not agreed",
    attend: "Turning up, or reaching the end"
  },

  confidence: { low: "low", medium: "medium", high: "high" },
  bases: { measured: "measured", estimated: "estimated", assumed: "assumed", none: "not estimated" },
  months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],

  /* id: [level, field, text]. level "fix" = the objective or test does not work yet. "consider" = your call. */
  checks: {
    noLearners: ["fix", "learners", "Say who your audience is."],
    noVerb: ["fix", "verb", "Add the one thing they will be able to do."],
    noWhat: ["fix", "what", "Say what they will do it to, or with."],
    noKind: ["consider", "kind", "Pick the kind of doing, so the test can be compared with it."],
    noSituation: ["consider", "situation", "Describe the situation. A skill can work in one setting and fall apart in another."],
    noCriterion: ["fix", "criterion", "Say what counts as good enough. Without it, nobody can tell a pass from a miss."],
    vagueVerb: ["fix", "verb", "Nobody can see someone “{word}”. What would you see them do? Try: {alternatives}."],
    twoActions: ["consider", "verb", "This looks like two actions. One result cannot settle both, so consider two objectives."],
    everything: ["consider", "what", "“{word}” is too big to test. Which part matters most?"],
    looseStandard: ["consider", "criterion", "“{word}” means something different to everyone. What would you count, time or check?"],
    feelingStandard: ["fix", "criterion", "Feeling “{word}” is a poor sign of what someone can do. Use something they produce or perform."],
    percentWhy: ["consider", "why", "Why this percentage? If a miss would be harmless, lower may be fine. If it would hurt someone, it may be too low."],
    noTestKind: ["fix", "testKind", "Choose how they will show it."],
    recallMismatch: ["fix", "testKind", "The objective asks for more than memory, but the test only checks memory. Have them do the thing itself."],
    noDelay: ["fix", "delay", "Choose when to test."],
    testNow: ["consider", "delay", "Straight after teaching shows what they can do today. Add a later check to see what stayed."],
    noNewCase: ["fix", "newCase", "Add an example they have not practised with."],
    sameCase: ["fix", "newCase", "The test example is the same as the teaching situation. Change it, or you may only be testing memory."],
    noFailure: ["fix", "failure", "Say what would show that they need more practice."],
    feelingFailure: ["consider", "failure", "Base this on what they do, not on how they feel."],
    noLeftOut: ["consider", "leftOut", "Name the limitations. It tells learners what this does not cover, and shows you what may need its own objective."],

    noFirstStep: ["consider", "firstStep", "Add a small first step, so starting is easy."],
    noEarlyCheck: ["consider", "earlyCheck", "Add an early check, so people find out soon whether they are on track."],
    noFeedback: ["consider", "feedback", "Say how they get feedback, and how fast."],
    noWayBack: ["consider", "wayBack", "Plan how someone rejoins after losing the thread."],

    mNoRole: ["fix", "mRole", "Name the role that decides."],
    mNoAction: ["fix", "mAction", "Say what they are being asked to decide or support."],
    mNoDate: ["fix", "mDate", "Add the date the decision is needed."],
    mNoStake: ["fix", "mGoal", "Name the business goal this affects."],
    mNoInaction: ["fix", "mInaction", "Say what happens if nobody acts."],
    mNoLikelihood: ["fix", "mLikelihood", "Say how likely it is. “Not known” is a valid answer."],
    mUnknown: ["consider", "mLikelihood", "“Not known” is honest. How could you find out, and by when?"],
    mRiskWord: ["consider", "mLikelihood", "People read “{word}” very differently. Add a number or a range next to it."],
    mConfidence: ["consider", "mConfidence", "Say how sure you are. That is separate from how likely it is."],
    mMoney: ["fix", "mSource", "There is a money or ROI figure here. Add its source, and say whether it is measured, estimated or assumed."],
    mRelative: ["consider", "mInaction", "A percentage change needs its starting point. Ten percent of what?"],
    mCausal: ["consider", "mInaction", "Learning alone rarely proves a business result. Try “is intended to contribute to”."],
    mNoCost: ["fix", "mCost", "Give the cost of acting as a range in money, time or people, or write “not estimated”."],
    mNoOwner: ["fix", "mOwner", "Name the role that follows up."],
    mNobody: ["fix", "mOwner", "If “{word}” owns it, nobody does. Name one role."],
    mNoMeasure: ["fix", "mMeasure", "Say what will be measured."],
    mNoReview: ["fix", "mReview", "Add a review date."],
    mReviewEarly: ["fix", "mReview", "The review is before the decision. Check the dates."]
  },

  text: {
    given: "Given", can: "can", enough: "well enough that", withHelp: "with", withoutHelp: "without help", they: "they", you: "you",
    question: "Could you {task}?", questionGiven: "Given {situation}, could you {task}?",
    managementAsk: "Ask {role} to decide whether to {action}.", managementAskBy: "Ask {role} to decide by {date} whether to {action}.",
    managementTip: "Explain the basics without waiting for questions. Some people won’t ask in front of others.",
    oneResult: "If it goes wrong once, that can just be a bad day. Let them try again.",
    twoCases: "Use two different examples, because one success can be luck."
  },

  /* The plan: the order of a talk or lesson. */
  plan: {
    open: "Open", practise: "Practise", tryIt: "Try it", managers: "Managers decide", later: "Afterwards",
    ask: "Ask them", sure: "How sure are you, from 0 to 10? Write it down.", leftOut: "Say what you will not cover",
    together: "Do it together", given: "Given {situation}: {task}.", support: "How much support",
    firstStep: "Start small: {text}.", earlyCheck: "Check early", feedback: "Feedback", visible: "Visible the whole time", wayBack: "How to rejoin", extras: "Distractions left out",
    alone: "They try it alone", now: "Now, given {situation}: {task}.", compare: "Compare what you did with the standard: {text}.",
    scoring: "How to score it", how: "How they show it", score: "Scoring", notCount: "Does not count", why: "Why this standard",
    again: "Check again", still: "Can they still do it?", another: "Use another example they have not practised with.", more: "They need more practice if {text}.",
    askManagers: "Ask for a decision", know: "Tell them before you ask",
    sureAll: "How sure are you, from 0 to 10, that you can do each of these? Write it down.", stillAll: "Can they still do all of it?", others: "Use examples they have not practised with.",
    moreTitle: "They need more practice if", objective: "Objective {n}", unnamed: "Not named yet", titles: "Learning objectives",
    title: "Learning objective", unfinished: "(unfinished)", empty: "(not filled in yet)", adhd: "ADHD-aware planning", management: "For managers"
  }
};
if (typeof module === "object" && module.exports) { module.exports = LO_RULES; }
