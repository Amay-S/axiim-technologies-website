export const serviceSlugs = [
  "product-engineering",
  "cloud-devops",
  "design-systems",
  "data-ai",
  "staff-augmentation",
  "support-maintenance",
] as const;

export type ServiceSlug = (typeof serviceSlugs)[number];

export type Service = {
  slug: ServiceSlug;
  title: string;
  /** One line, used in menus, meta descriptions and compact lists. */
  short: string;
  summary: string;
  audience: string;
  deliverables: { title: string; body: string }[];
  problem: { title: string; body: string[] };
  approach: { title: string; body: string }[];
  faqs: { q: string; a: string }[];
  /** Slug of a case study. Shown only when that case study is approved. */
  relatedCase?: string;
};

export const services: Service[] = [
  {
    slug: "product-engineering",
    title: "Product engineering",
    short: "Full-stack product teams that own discovery through delivery.",
    summary:
      "Full-stack product teams that own discovery through delivery. We work as an extension of your org, shipping features, improving quality, and reducing time-to-value.",
    audience: "Startups and scale-ups that need senior builders without long hiring cycles.",
    deliverables: [
      {
        title: "Shippable increments every sprint",
        body: "Working software you can put in front of users, not a progress report.",
      },
      {
        title: "Clear technical ownership and documentation",
        body: "Every system has a named owner and a written record of how it works and why.",
      },
      {
        title: "Architecture that grows with your users",
        body: "Simple where it can be, with room to scale where you will need it.",
      },
    ],
    problem: {
      title: "The roadmap is moving faster than the team.",
      body: [
        "You know what the product needs next. The people who could build it are busy, not hired yet, or tied up keeping the current version running.",
        "Adding more hands without senior ownership tends to make it worse. Decisions wait, quality slips, and each release takes longer than the last.",
      ],
    },
    approach: [
      {
        title: "Start with the problem",
        body: "We spend the first sessions with your users, your data and your codebase, then agree on what the first release has to prove.",
      },
      {
        title: "Build in thin slices",
        body: "Each sprint delivers something complete, from interface to database, so you can test it with real people and change course early.",
      },
      {
        title: "Own it properly",
        body: "Tests, monitoring and documentation are written alongside the feature, so your team can take over any part of it.",
      },
    ],
    faqs: [
      {
        q: "Can you work with our existing codebase?",
        a: "Yes. We start by reading it, running it and talking to the people who know it. You get a short written view of what to keep, what to change and in what order.",
      },
      {
        q: "Who owns the code?",
        a: "Ownership is set out in your agreement before work starts. We work in your repositories and your accounts wherever we can, so nothing has to be handed back at the end.",
      },
      {
        q: "Do you handle design as well?",
        a: "Yes. Designers and engineers work on the same slice at the same time, which avoids a long gap between a mockup and working software.",
      },
    ],
    relatedCase: "northline-retail",
  },
  {
    slug: "cloud-devops",
    title: "Cloud & DevOps",
    short: "Modern delivery pipelines and cloud environments built for reliability.",
    summary:
      "We modernize delivery pipelines, harden cloud environments, and make reliability a product feature, not an afterthought.",
    audience: "Teams moving from manual releases to continuous delivery.",
    deliverables: [
      {
        title: "CI/CD with confidence and rollback paths",
        body: "Every change is tested the same way, and every release can be undone quickly.",
      },
      {
        title: "Cost-aware cloud architecture",
        body: "Infrastructure sized to real usage, with spending you can see and explain.",
      },
      {
        title: "Observability and incident-ready ops",
        body: "Useful alerts, clear dashboards and runbooks your on-call engineers will actually open.",
      },
    ],
    problem: {
      title: "Releases should not need a brave person and a quiet evening.",
      body: [
        "When deployment is manual, teams release less often. Each release then carries more change, more risk and more people watching a terminal.",
        "The cloud environment often tells the same story: settings nobody wrote down, a bill nobody can explain, and alerts everyone has learned to ignore.",
      ],
    },
    approach: [
      {
        title: "Map what is there",
        body: "We trace a change from commit to production and record every manual step, shared credential and single point of failure.",
      },
      {
        title: "Automate the path",
        body: "Infrastructure moves into code, checks move into the pipeline, and releases become small and reversible.",
      },
      {
        title: "Make it visible",
        body: "We agree on what healthy means for your product, then measure it and alert only when it matters.",
      },
    ],
    faqs: [
      {
        q: "Do we have to change cloud provider?",
        a: "No. We improve the environment you have. If a move would clearly pay for itself, we will show you the reasoning and let you decide.",
      },
      {
        q: "Can you do this while we keep shipping?",
        a: "Yes. We change the pipeline in stages and run the old and new paths side by side until the new one has earned trust.",
      },
      {
        q: "Who runs it afterwards?",
        a: "Your team, with runbooks and training from us. If you would rather share the load, our support and maintenance service covers that.",
      },
    ],
    relatedCase: "voltgrid-energy",
  },
  {
    slug: "design-systems",
    title: "UI/UX & design systems",
    short: "Product flows and component libraries that work for users and engineers.",
    summary:
      "From product flows to component libraries, we craft experiences that are clear for users and efficient for engineering.",
    audience: "Product orgs aligning brand, UX, and frontend implementation.",
    deliverables: [
      {
        title: "Research-backed flows and prototypes",
        body: "Journeys tested with people before they are built, so you commit to the right one.",
      },
      {
        title: "Reusable design tokens and components",
        body: "One source for color, type and spacing, shared by design files and code.",
      },
      {
        title: "Accessible, responsive interfaces",
        body: "Keyboard, screen reader and small-screen behavior are designed in from the start.",
      },
    ],
    problem: {
      title: "Every team built its own button.",
      body: [
        "As a product grows, small differences pile up. Screens stop matching, simple changes touch dozens of files, and design files drift away from what is live.",
        "Users feel it as friction. Engineers feel it as rework.",
      ],
    },
    approach: [
      {
        title: "Watch people use it",
        body: "We look at how the product is used today, where people hesitate, and which journeys matter most to the business.",
      },
      {
        title: "Design the parts and the whole",
        body: "Flows and components are worked on together, so the system is shaped by real screens rather than theory.",
      },
      {
        title: "Ship it in code",
        body: "Components are built, documented and tested in your stack, then adopted one screen at a time.",
      },
    ],
    faqs: [
      {
        q: "Do we need a full redesign?",
        a: "Usually not. A design system can start with the parts you touch most and spread as you work on each screen.",
      },
      {
        q: "Can you work with our brand agency?",
        a: "Yes. We turn brand guidelines into tokens and components that hold up in a real interface, and flag anything that will not pass accessibility checks.",
      },
      {
        q: "Which frameworks do you build in?",
        a: "We build in what your team already uses. If you are starting fresh, we will recommend an option your team can maintain.",
      },
    ],
    relatedCase: "brightpath-edu",
  },
  {
    slug: "data-ai",
    title: "Data & AI",
    short: "Analytics foundations, ML-assisted features and responsible automation.",
    summary:
      "We help you put data to work: analytics foundations, ML-assisted features, and responsible automation that serves real workflows.",
    audience: "Companies ready to move from dashboards to actionable intelligence.",
    deliverables: [
      {
        title: "Trusted data pipelines",
        body: "Tested, monitored and documented, so people stop asking which number is right.",
      },
      {
        title: "Product features powered by models",
        body: "Predictions and automation placed where a decision is actually made.",
      },
      {
        title: "Governance and evaluation practices",
        body: "Clear rules for data use, and a repeatable way to measure whether a model is good enough.",
      },
    ],
    problem: {
      title: "Plenty of dashboards. Not enough decisions.",
      body: [
        "Most companies already collect the data they need. It sits in separate systems, disagrees with itself, and reaches people after the moment to act has passed.",
        "Adding a model on top of that does not fix it. It makes the uncertainty harder to see.",
      ],
    },
    approach: [
      {
        title: "Pick one workflow",
        body: "We find a decision that happens often, costs something when it goes wrong, and can be improved with data you already have.",
      },
      {
        title: "Fix the foundation",
        body: "The pipeline behind that workflow gets tests, ownership and monitoring before any model depends on it.",
      },
      {
        title: "Measure, then automate",
        body: "We agree on how to judge results, compare against how it is done today, and keep people in control of the outcomes that matter.",
      },
    ],
    faqs: [
      {
        q: "Do we need perfect data first?",
        a: "No. You need reliable data for one workflow. We start there and widen the foundation as each use proves its worth.",
      },
      {
        q: "How do you decide whether AI is the right tool?",
        a: "We test it against the simplest thing that could work. If a rule or a better report solves the problem, we will recommend that.",
      },
      {
        q: "How do you handle sensitive data?",
        a: "We agree on access, retention and where data may be processed before any work begins, and build those limits into the system.",
      },
    ],
    relatedCase: "ledgerly-finance",
  },
  {
    slug: "staff-augmentation",
    title: "Staff augmentation",
    short: "Senior engineers, tech leads and specialists embedded in your squads.",
    summary:
      "Embed senior engineers, tech leads, or specialists into your squads. Same rituals, shared goals, no fluff.",
    audience: "Teams that need capacity or niche expertise for a defined chapter.",
    deliverables: [
      {
        title: "Senior talent ready in weeks, not months",
        body: "People who can read an unfamiliar codebase and be useful early.",
      },
      {
        title: "Alignment with your tools and process",
        body: "Your repositories, your stand-ups, your definition of done.",
      },
      {
        title: "Knowledge transfer built into the engagement",
        body: "Pairing, reviews and written notes throughout, so expertise stays when we leave.",
      },
    ],
    problem: {
      title: "The gap is specific, and the deadline is real.",
      body: [
        "Hiring a senior engineer takes months. Your project needs one now, perhaps for a migration, a launch or a skill nobody on the team has used before.",
        "The usual shortcut is extra people who need as much guidance as they provide.",
      ],
    },
    approach: [
      {
        title: "Define the seat",
        body: "We talk with your tech lead about the work, the team and the gap, and agree on what a good first month looks like.",
      },
      {
        title: "Join the team",
        body: "Our engineer works inside your squad with the same rituals and the same goals as everyone else.",
      },
      {
        title: "Leave it stronger",
        body: "Handover starts on day one, through pairing and documentation, not in the last week.",
      },
    ],
    faqs: [
      {
        q: "Can we meet the engineer first?",
        a: "Yes. You speak with the person who would join you before you commit to anything.",
      },
      {
        q: "Which time zones do you cover?",
        a: "Our offices are in Toronto, Vancouver and Phoenix, so we work across North American business hours. We agree on overlap for teams elsewhere.",
      },
      {
        q: "What if our needs change?",
        a: "Tell us early. We review the engagement with you regularly and adjust the role or the scope as the work changes.",
      },
    ],
    relatedCase: "cascade-logistics",
  },
  {
    slug: "support-maintenance",
    title: "Support & maintenance",
    short: "Monitoring, updates and steady improvement after launch.",
    summary:
      "Keep critical systems healthy after launch with proactive monitoring, dependency hygiene, and prioritized enhancements.",
    audience: "Product owners who need a steady engineering partner post-launch.",
    deliverables: [
      {
        title: "SLA-backed response and resolution",
        body: "Response and resolution targets agreed in writing, by severity.",
      },
      {
        title: "Security and dependency updates",
        body: "Regular, tested updates in place of one large, risky catch-up.",
      },
      {
        title: "Continuous improvement backlog",
        body: "A prioritized list of small improvements that keeps the product moving.",
      },
    ],
    problem: {
      title: "Launch day is the start of the work.",
      body: [
        "Once a product is live, attention moves on. Dependencies age, small faults go unreported, and the people who built it get pulled onto something else.",
        "Then something breaks, and the first hour goes on finding out who knows how it works.",
      ],
    },
    approach: [
      {
        title: "Learn the system",
        body: "We review the code, infrastructure and history, then write down what is fragile and what is critical.",
      },
      {
        title: "Set the watch",
        body: "Monitoring, alerting and response targets are agreed with you, along with who gets called and when.",
      },
      {
        title: "Keep improving",
        body: "Between incidents we work through updates and enhancements in priority order, and report on what changed.",
      },
    ],
    faqs: [
      {
        q: "Will you support software you did not build?",
        a: "Yes. We begin with a review of the system, so both sides know what they are taking on before response targets are set.",
      },
      {
        q: "What does the SLA cover?",
        a: "Response and resolution targets for each severity level, plus the hours of cover. We set them with you according to how critical the system is.",
      },
      {
        q: "Can support include new features?",
        a: "Yes. Prioritized enhancements are part of the service. Larger pieces of work can be planned as a focused project.",
      },
    ],
    relatedCase: "harbor-health",
  },
];

export const getService = (slug: string) => services.find((s) => s.slug === slug);
export const isServiceSlug = (v: unknown): v is ServiceSlug => serviceSlugs.includes(v as ServiceSlug);
