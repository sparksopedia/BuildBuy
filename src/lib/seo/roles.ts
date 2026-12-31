import type { Guide } from "./site";

export const ROLES: Guide[] = [
  {
    slug: "product-managers",
    nav: "Product Managers",
    title: "Prioritization Tool for Product Managers",
    description: "Free prioritization tool for product managers. Score your backlog with RICE, ICE, MoSCoW or Kano, collect stakeholder input, and see where people disagree.",
    h1: "Prioritization and build vs. buy decisions for product managers",
    intro: "You rarely get to decide alone. Sales wants the deal blocker, engineering wants the platform work, and support wants the bug that keeps coming back. Build or Buy puts everyone's scores side by side so the discussion starts from evidence.",
    sections: [
      { heading: "Choose a framework by the question you face", bullets: [
        "Which roadmap bets deserve this quarter? Use RICE when you can estimate reach.",
        "Which of these early ideas is worth a closer look? Use ICE.",
        "What has to ship in this release? Use MoSCoW.",
        "Which features will customers notice? Use the Kano model.",
        "Should we build this capability at all? Use a build vs. buy rubric.",
      ] },
      { heading: "Run a scoring round before the roadmap meeting", text: ["Add the candidate items, share the code, and ask each stakeholder to score on their own. Scoring separately keeps the first or loudest opinion from anchoring everyone else."],
        bullets: ["Compare results by department, not only by average.", "Open the items with the widest spread first. That is where assumptions differ.", "Write down the ranking and why you chose what you chose."] },
      { heading: "Mistakes to avoid", bullets: [
        "Treating a score as the decision. It ranks the conversation; you still make the call.",
        "Comparing items of very different sizes. Split epics before scoring them.",
        "Changing frameworks every quarter, which makes rankings impossible to compare.",
      ] },
    ],
    faq: [
      { q: "Which prioritization framework is best for product managers?", a: "RICE suits quarterly roadmaps where reach can be measured. ICE suits fast triage of early ideas. MoSCoW suits release scoping. No single framework fits every question." },
      { q: "Do stakeholders need an account to score?", a: "No. The person creating the rubric or framework needs a free account. People you invite score with a shared code." },
    ],
    related: ["/frameworks/rice", "/frameworks/kano-model", "/frameworks/moscow", "/for/chief-product-officers"],
  },
  {
    slug: "program-managers",
    nav: "Program Managers",
    title: "Decision Tool for Program Managers",
    description: "Free decision tool for program managers. Align cross-functional teams, rank competing work by urgency and cost of delay, and document each decision.",
    h1: "Cross-functional decisions for program and project managers",
    intro: "A program stalls when teams agree in the meeting and disagree afterwards. A shared scoring round makes each team's position visible early, while there is still time to resolve it.",
    sections: [
      { heading: "Frameworks for sequencing work", bullets: [
        "Cost of Delay ranks work by what you lose by waiting, divided by how long it takes.",
        "The Eisenhower Matrix separates urgent work from important work.",
        "MoSCoW fixes scope when the date cannot move.",
        "Value vs. Effort gives a quick first pass across many workstreams.",
      ] },
      { heading: "Turn input into a decision record", text: ["Ask each team to pick its department when it scores. The results then show which groups agree and which do not."],
        bullets: ["Name one decision owner before scoring starts.", "Set a closing date for input.", "Discuss the low-agreement items, then record the outcome and the reasoning.", "Add it to your program notes. Rubric results can be exported to PDF or CSV."] },
      { heading: "When to re-score", text: ["Re-run the exercise when a dependency slips, a deadline moves or a team's capacity changes. A ranking is only as current as its inputs."] },
    ],
    faq: [
      { q: "How do you get alignment across teams on priorities?", a: "Agree on the criteria first, have each team score independently, then spend the meeting on the items where scores differ most." },
      { q: "What is the difference between urgency and cost of delay?", a: "Urgency asks how soon something must happen. Cost of delay asks how much value is lost while it waits, and weighs that against the time the work takes." },
    ],
    related: ["/frameworks/cost-of-delay", "/frameworks/eisenhower-matrix", "/frameworks/moscow", "/for/vp-engineering"],
  },
  {
    slug: "vp-engineering",
    nav: "VPs of Engineering",
    title: "Build vs. Buy Tool for VPs of Engineering",
    description: "Free build vs. buy scoring tool for VPs of Engineering. Weigh maintenance, capacity, integration and time to value with input from your team leads.",
    h1: "Build vs. buy for VPs of Engineering",
    intro: "Building costs more than the first release. Someone has to run it, secure it and staff it for years. A structured rubric gets that cost into the discussion before the commitment is made.",
    sections: [
      { heading: "Questions to put in the rubric", bullets: [
        "Does this capability set the product apart?",
        "Who maintains it in year three, and what will they not be doing instead?",
        "How hard is integration with the systems you already run?",
        "What are the security, compliance and on-call obligations?",
        "How costly is it to switch away if the vendor changes price or direction?",
      ] },
      { heading: "Get honest input from your leads", text: ["Engineers can lean toward building, and busy teams toward buying. Have leads score separately, with N/A available when someone cannot judge a dimension, then talk through the gaps."] },
      { heading: "Plan the capacity too", text: ["Use Cost of Delay to compare platform work with feature work on the same footing, so maintenance and risk reduction are not always last in line."] },
    ],
    faq: [
      { q: "When should an engineering team build instead of buy?", a: "Build when the capability differentiates your product, you have people to own it long term, and no vendor meets the requirement without heavy workarounds." },
      { q: "What costs are most often missed in build vs. buy?", a: "Ongoing maintenance, security work, on-call load, documentation, hiring and the opportunity cost of the engineers assigned to it." },
    ],
    related: ["/build-vs-buy-framework", "/build-vs-buy-template", "/frameworks/cost-of-delay", "/for/cto"],
  },
  {
    slug: "cto",
    nav: "CTOs",
    title: "Build vs. Buy Decision Tool for CTOs",
    description: "Free build vs. buy decision tool for CTOs. Compare strategic fit, total cost, lock-in and risk, gather leadership input, and keep a record of the rationale.",
    h1: "Build vs. buy decisions for CTOs",
    intro: "The expensive technology choices are the ones that are hard to reverse. Before you sign a multi-year contract or staff a new platform team, find out whether your leadership team sees the trade-off the same way.",
    sections: [
      { heading: "Criteria worth scoring", bullets: [
        "Strategic differentiation: is this where the company competes?",
        "Total cost of ownership over three to five years, not year one.",
        "Lock-in and exit cost, including getting your data out.",
        "Security, privacy and regulatory exposure.",
        "Speed to value compared with the date the business needs.",
      ] },
      { heading: "Bring finance and operations in early", text: ["A technology decision that finance or operations first sees at signature tends to reopen. Invite them to score the dimensions they know, and let them mark N/A on the rest."] },
      { heading: "Leave a trail", text: ["Keep the exported rubric results with your architecture decision records. When the question returns in eighteen months, you can see what you knew and what has changed."] },
    ],
    faq: [
      { q: "How should a CTO approach a build vs. buy decision?", a: "Decide first whether the capability is a differentiator, then compare total cost, risk and reversibility, and collect independent scores from the functions that will live with the result." },
      { q: "Is Build or Buy free for company use?", a: "Yes. The tool is free and ad-free. Creating a rubric takes a free account, and invited evaluators do not need one." },
    ],
    related: ["/build-vs-buy-framework", "/make-or-buy-decision", "/for/vp-engineering", "/for/chief-product-officers"],
  },
  {
    slug: "chief-product-officers",
    nav: "Chief Product Officers",
    title: "Portfolio Prioritization for CPOs",
    description: "Free portfolio prioritization tool for Chief Product Officers. Compare bets across teams, measure leadership alignment, and explain trade-offs clearly.",
    h1: "Portfolio prioritization for Chief Product Officers",
    intro: "At portfolio level the hard part is not ranking one backlog. It is getting several leaders to apply the same standard, and explaining to the board why some good ideas are waiting.",
    sections: [
      { heading: "Set one standard across teams", text: ["Pick a framework per decision type and keep it. Scores from the same scale and criteria can be discussed together; a mix of methods cannot."],
        bullets: ["RICE for roadmap bets with measurable reach.", "Cost of Delay for time-sensitive commitments.", "Value vs. Effort for an early portfolio sweep.", "A build vs. buy rubric for new capabilities and acquisitions of tooling."] },
      { heading: "Read the disagreement", text: ["A high average with a wide spread is not consensus. Look at standard deviation and the heat map to find the bets leadership has not actually agreed on."] },
      { heading: "Communicate the trade-off", text: ["Share what ranked highest, what was set aside and what would change the answer. People accept a no more readily when they can see the criteria."] },
    ],
    faq: [
      { q: "How can a CPO measure leadership alignment?", a: "Have each leader score the same items independently, then look at the spread of scores per item. A small spread suggests agreement; a large one is worth discussing." },
      { q: "Which framework works for portfolio decisions?", a: "Cost of Delay and RICE work well for ranking investments. Value vs. Effort is useful for a quick first screen." },
    ],
    related: ["/frameworks/rice", "/frameworks/cost-of-delay", "/frameworks/value-vs-effort", "/for/product-managers"],
  },
];
