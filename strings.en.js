/* Interface text (English). To translate, copy this file and rules.js. */
var LO_STRINGS = {
  steps: [
    { id: "modes", short: "Options", title: "Do you want extra planning help?", lead: "Each one adds a few questions, and you can skip both. You can switch them on or off at any time.",
      fields: [
        { id: "adhd", type: "flag", label: "ADHD-aware planning", hint: "Adds questions that make steps, time and feedback easier to see and act on. They draw on ADHD research and what adults with ADHD report. No guarantee, and no substitute for asking your audience." },
        { id: "management", type: "flag", label: "Managers will be there too", hint: "Adds a part for the people who decide: what is at stake, what it costs, and what you need from them." }
      ] },
    { id: "who", short: "Audience", title: "Who is your audience?", lead: "Describe one group. What they already know decides how much support they need. If managers will be there too, leave them out here. They have their own option.",
      fields: [
        { id: "learners", type: "text", label: "Your audience", hint: "Example: staff who cycle to work" },
        { id: "prior", type: "radio", options: "priors", label: "How much do they already know about the topic?" }
      ] },
    { id: "action", short: "Action", title: "What will they be able to do afterwards?", lead: "Choose one action that you could watch, hear or read. You cannot watch someone “understand” a topic, but you can hear them explain it.",
      fields: [
        { id: "kind", type: "radio", options: "kinds", label: "What type of action is it?" },
        { id: "verb", type: "verb", label: "Which verb describes it best?", hint: "Type any verb, or pick one below. The list is there to help, not to limit you." },
        { id: "what", type: "text", label: "What will they do this with, or to?", hint: "This completes the sentence “They can repair …”. Example: the inner tube" }
      ] },
    { id: "where", short: "Situation", title: "In what situation will they do it?", lead: "Describe the starting point and what they may use. Your test should match it.",
      fields: [
        { id: "situation", type: "text", label: "What are they given, or faced with?", hint: "This completes “Given …”. Example: a bike with a flat tyre" },
        { id: "help", type: "text", label: "Which tools or help may they use?", optional: true, hint: "Example: using a basic repair kit. Or: no help" }
      ] },
    { id: "standard", short: "Standard", title: "How well do they need to do it?", lead: "This is the line between “they can do it” and “they need more practice”. Choose something you can count, time or check.",
      fields: [
        { id: "criterion", type: "text", label: "They have done it well enough when", hint: "Example: the tyre is still firm the next morning. Or: within 20 minutes" },
        { id: "why", type: "text", label: "Why is this the right level?", optional: true, hint: "Example: a slow leak would leave them stranded on the way home" }
      ] },
    { id: "test", short: "Test", title: "How will you test it?", lead: "Plan the test now, so that what you teach and what you test fit together.",
      fields: [
        { id: "testKind", type: "radio", options: "testKinds", label: "How will learners show that they can do it?" },
        { id: "delay", type: "radio", options: "delays", label: "When will you test it?" },
        { id: "newCase", type: "text", label: "Which new example will you use for the test?", hint: "Choose one they have not practised with. That shows whether they can apply it, not just repeat it. Example: a different bike with a flat tyre" }
      ] },
    { id: "miss", short: "More practice", title: "How will you know they need more practice?", lead: "Decide this before the test. It keeps the result fair and tells you what to teach again.",
      fields: [
        { id: "failure", type: "text", label: "They need more practice if", hint: "Example: the tyre is soft the next morning, or someone else finished the repair" },
        { id: "notCount", type: "checks", options: "notCount", label: "Which of these are not proof that they can do it?" },
        { id: "twoCases", type: "flag", label: "Test with two different examples", hint: "Worth it when a mistake would be serious. One success can be luck." }
      ] },
    { id: "rest", short: "Limitations", title: "What are the limitations?", lead: "One objective cannot cover a whole topic. Naming its limits tells learners what to expect, and shows you what may need its own objective.",
      fields: [
        { id: "leftOut", type: "text", label: "What is outside the scope of this objective?", optional: true, hint: "Example: tubeless tyres and brake repairs" }
      ] },
    { id: "adhd1", short: "Getting started", mode: "adhd", title: "How will you help them get started?", lead: "The objective stays just as demanding. Only the route changes. Offer this to the whole group, so nobody has to say who needs it.",
      fields: [
        { id: "firstStep", type: "text", label: "What is the first small step?", hint: "Something they can finish in a couple of minutes. Example: find the hole and mark it with chalk" },
        { id: "earlyCheck", type: "text", label: "When can they first check that they are on track?", hint: "Example: after patching, before the tube goes back in" },
        { id: "feedback", type: "text", label: "How will they get feedback, and how fast?", hint: "Example: straight away; bubbles in the water show a leak" }
      ] },
    { id: "adhd2", short: "Staying on track", mode: "adhd", title: "How will you help them stay on track?", lead: "Attention drifts, for all sorts of reasons. Plan what people can look at, and how they get back in.",
      fields: [
        { id: "visible", type: "text", label: "What can they see the whole time?", optional: true, hint: "Example: the goal, the steps left and the finish time" },
        { id: "wayBack", type: "text", label: "How can someone rejoin after losing the thread?", hint: "Example: each step has a photo on the wall; the current one is marked" },
        { id: "extras", type: "text", label: "What could distract them, and can be left out?", optional: true, hint: "Stories, images or effects that do not help with the objective. Example: the history of the bicycle" }
      ] },
    { id: "m1", short: "Decision", mode: "management", title: "What do you need management to decide?", lead: "This becomes the moment in your plan when you ask for a decision.",
      fields: [
        { id: "mRole", type: "text", label: "Who decides?", hint: "Name a role. Example: the head of facilities" },
        { id: "mAction", type: "text", label: "What should they decide on?", hint: "This completes “decide whether to …”. Example: offer the repair workshop twice a year" },
        { id: "mDate", type: "date", label: "When do you need the decision?" }
      ] },
    { id: "m2", short: "Stakes", mode: "management", title: "Why does it matter to the business?", lead: "Describe what could happen without a decision, and be open about what you do not know.",
      fields: [
        { id: "mGoal", type: "text", label: "Which business goal does this affect?", hint: "Example: more staff cycling to work" },
        { id: "mInaction", type: "text", label: "What happens if nobody acts?", hint: "Example: people go back to driving after their first flat tyre" },
        { id: "mLikelihood", type: "text", label: "How likely is that?", hint: "A number or range, over a period. “Not known” is a valid answer." },
        { id: "mConfidence", type: "radio", options: "confidence", label: "How sure are you about that likelihood?" }
      ] },
    { id: "m3", short: "Cost and follow-up", mode: "management", title: "What does it cost, and who follows up?",
      fields: [
        { id: "mCost", type: "text", label: "What does acting cost?", hint: "A range in money, time or people. Example: 3 to 4 hours of a trainer’s time per workshop. Or: not estimated" },
        { id: "mBasis", type: "radio", options: "bases", label: "How did you get that figure?" },
        { id: "mSource", type: "text", label: "Where do your figures come from?", optional: true, hint: "This tool can check that a source is there. It cannot check that it is true." },
        { id: "mOwner", type: "text", label: "Who follows up?", hint: "Name one role. Example: the travel coordinator" },
        { id: "mMeasure", type: "text", label: "What will you measure to see whether it worked?", hint: "Example: how many staff repair a tyre without help" },
        { id: "mReview", type: "date", label: "When will you review it?" }
      ] }
  ],
  ui: {
    app: "Learning Objectives Builder",
    homeTitle: ["Learning", "objectives", "builder"],
    homeLead: "Tell us who your audience is and what you would like them to be able to do. The tool walks you through it step by step and helps you find a clear learning objective, along with a way to test it. That gives the lesson, talk or training you build from it a better chance to succeed.",
    start: "Start a new objective", example: "Show me an example", open: "Open a saved file", yours: "Your objectives", unfinished: "Unfinished objective",
    edit: "Edit", duplicate: "Duplicate", remove: "Delete", result: "See result", removeAll: "Delete everything", saveAll: "Save all to a file",
    confirmRemove: "Delete this objective? This cannot be undone.", confirmAll: "Delete every objective stored in this browser? This cannot be undone.",
    noAi: "No AI inside", noAiText: "The suggestions and checks follow fixed rules.",
    privacy: "What you write stays in this browser. Nothing is sent anywhere. On a shared computer, save a file and then delete everything here.",
    step: "Step {n} of {total}", back: "Back", next: "Next", finish: "See result", steps: "Steps", progress: "{done} of {total} questions answered", progressNote: "Optional ones are not counted.", done: "done", optional: "optional",
    soFar: "Your objective so far", blanks: { situation: "situation", learners: "audience", task: "action", help: "", criterion: "standard" },
    suggestions: "Suggestions", more: "Show all {n}", noMatch: "Not in our list. That is fine, as long as you could watch them do it.",
    fix: "Fix", consider: "Consider",
    another: "Is there something else they should be able to do after this event?", upTo: "You can have up to three objectives.", oneMore: "You can add one more.", addGoal: "Add another objective",
    goalStep: "Objective {g}: step {n} of {total}", goalN: "Objective {n}", toPlan: "Back to the plan", sameAudience: "It is the same for all objectives.", audience: "Your audience",
    laterOnce: "You check all objectives again at the same time, so there is no question about that here.", canAll: "After this, {who} can:", moveUp: "Move up", removeGoal: "Remove", confirmGoal: "Remove this objective from the plan? This cannot be undone.", moved: "Moved up.", removed: "Removed.",
    resultTitle: "Your plan", poster: "Where you are taking them", gaps: { situation: "what?", learners: "who?", task: "do what?", criterion: "how well?" },
    toFix1: "One thing to fix", toFix: "{n} things to fix", showAll: "Show {n} more", look1: "One thing to consider", look: "{n} things to consider", tryAppears: "“Try it” then appears below.",
    emptyParts: { adhd: "Your ADHD-aware plan is still empty.", management: "The part for managers is still empty." }, fillIn: "Answer these questions", change: "Change this",
    copyAll: "Copy as an outline", moreActions: "More", copied: "Copied.", copyFail: "Copying did not work here. Use “Download as text” instead.", print: "Print", download: "Download as text", save: "Save to a file",
    home: "All objectives", saved: "Saved in this browser.", saveFail: "This browser is not storing data. Save to a file before you close the page.",
    imported: "Opened {n} from the file.", importFail: "That file could not be opened. It needs to be a file saved from this tool.", evidence: "Evidence and limits"
  },
  example: { adhd: true, management: true, twoCases: false, learners: "staff who cycle to work", prior: "mixed", kind: "perform", verb: "repair", what: "the inner tube",
    situation: "a bike with a flat tyre", help: "using a basic repair kit", criterion: "the tyre is still firm the next morning", why: "a slow leak would leave them stranded on the way home",
    testKind: "task", delay: "month", newCase: "a different bike with a flat tyre", failure: "the tyre is soft the next morning, or someone else finished the repair", notCount: ["confident", "helped", "attend"],
    leftOut: "tubeless tyres and brake repairs", firstStep: "find the hole and mark it with chalk", earlyCheck: "after patching, before the tube goes back in",
    feedback: "straight away; bubbles in the water show a leak", visible: "the goal, the steps left and the finish time", wayBack: "each step has a photo on the wall; the current one is marked", extras: "the history of the bicycle",
    mRole: "the head of facilities", mAction: "offer the repair workshop twice a year", mDate: "2027-06-30", mGoal: "more staff cycling to work", mInaction: "people may go back to driving after their first flat tyre", mLikelihood: "not known",
    mConfidence: "low", mCost: "3 to 4 hours of a trainer’s time per workshop", mBasis: "estimated", mSource: "invented for this example", mOwner: "the travel coordinator", mMeasure: "how many staff repair a tyre without help", mReview: "2027-12-01" }
};
