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
        body: "Working software at the end of each sprint, not a progress report.",
      },
      {
        title: "Clear technical ownership and documentation",
        body: "A named owner for each system, and a written record of how it works and why.",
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
        body: "Discovery looks at your users, your data and any existing code, and defines what the first release has to prove.",
      },
      {
        title: "Build in thin slices",
        body: "Work is split into small, complete pieces, from interface to database, so it can be tried with real people early.",
      },
      {
        title: "Make it maintainable",
        body: "Tests, monitoring and documentation are part of the work, so another engineer can pick it up.",
      },
    ],
    faqs: [
      {
        q: "Can you work with our existing codebase?",
        a: "Yes. Product engineering covers existing products as well as new ones.",
      },
      {
        q: "Does this include design?",
        a: "It can. UI/UX and design systems is one of our six services, and design and engineering can be scoped together.",
      },
      {
        q: "What does the service cover?",
        a: "Discovery through delivery: defining the product, designing it, building it and releasing it.",
      },
    ],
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
        body: "Automated checks on each change, and a way to undo a release.",
      },
      {
        title: "Cost-aware cloud architecture",
        body: "Infrastructure sized to real usage, with spending you can see and explain.",
      },
      {
        title: "Observability and incident-ready ops",
        body: "Alerts, dashboards and runbooks for the people on call.",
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
        body: "The first step is tracing a change from commit to production, including manual steps and single points of failure.",
      },
      {
        title: "Automate the path",
        body: "Infrastructure moves into code, checks move into the pipeline, and releases become smaller and reversible.",
      },
      {
        title: "Make it visible",
        body: "Healthy is defined for your product, then measured, with alerts for the things that matter.",
      },
    ],
    faqs: [
      {
        q: "Do we have to change cloud provider?",
        a: "No. The work can be done in the cloud environment you already use.",
      },
      {
        q: "Is this only for large teams?",
        a: "No. It suits any team moving from manual releases to continuous delivery.",
      },
      {
        q: "Who looks after it afterwards?",
        a: "Your own team can run it. Ongoing care is also available through support and maintenance.",
      },
    ],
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
        body: "Journeys drawn, prototyped and tried out before they are built.",
      },
      {
        title: "Reusable design tokens and components",
        body: "One source for color, type and spacing, shared by design files and code.",
      },
      {
        title: "Accessible, responsive interfaces",
        body: "Keyboard, screen reader and small-screen behavior considered from the start.",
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
        title: "See how it is used",
        body: "Research looks at how the product is used today and which journeys matter most.",
      },
      {
        title: "Design the parts and the whole",
        body: "Flows and components are worked on together, so the system is shaped by real screens.",
      },
      {
        title: "Carry it into code",
        body: "Components are built and documented for your frontend, then adopted screen by screen.",
      },
    ],
    faqs: [
      {
        q: "Do we need a full redesign?",
        a: "Not necessarily. A design system can start with a few shared parts and grow from there.",
      },
      {
        q: "Can you work from existing brand guidelines?",
        a: "Yes. Brand guidelines can be turned into tokens and components for a real interface.",
      },
      {
        q: "Do you build the components as well as design them?",
        a: "Yes. The service covers design files and the frontend components that match them.",
      },
    ],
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
        body: "Pipelines that are tested, monitored and documented.",
      },
      {
        title: "Product features powered by models",
        body: "Predictions and automation placed where a decision is actually made.",
      },
      {
        title: "Governance and evaluation practices",
        body: "Clear rules for data use, and a repeatable way to measure a model.",
      },
    ],
    problem: {
      title: "Plenty of dashboards. Not enough decisions.",
      body: [
        "Often the data already exists. It sits in separate systems, disagrees with itself, and reaches people after the moment to act has passed.",
        "Adding a model on top of that does not fix it. It makes the uncertainty harder to see.",
      ],
    },
    approach: [
      {
        title: "Pick one workflow",
        body: "The best place to start is a decision that happens often and can be improved with data you already have.",
      },
      {
        title: "Fix the foundation",
        body: "The pipeline behind that workflow gets tests, ownership and monitoring before a model depends on it.",
      },
      {
        title: "Measure, then automate",
        body: "Results are compared with how the work is done today before anything is automated.",
      },
    ],
    faqs: [
      { q: "Do we need perfect data first?", a: "No. The work can begin with the data behind a single workflow." },
      {
        q: "Is AI always part of the work?",
        a: "No. The service also covers analytics foundations and data pipelines on their own.",
      },
      {
        q: "What does responsible automation mean here?",
        a: "Automation that serves a real workflow, with governance and evaluation as part of the work.",
      },
    ],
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
        body: "Engineers, tech leads and specialists who can work in an established codebase.",
      },
      {
        title: "Alignment with your tools and process",
        body: "Your repositories, your stand-ups, your definition of done.",
      },
      {
        title: "Knowledge transfer built into the engagement",
        body: "Pairing, reviews and written notes, so knowledge stays with your team.",
      },
    ],
    problem: {
      title: "The gap is specific, and the deadline is real.",
      body: [
        "Hiring takes time. Your project needs someone now, perhaps for a migration, a launch or a skill nobody on the team has used before.",
        "The usual shortcut is extra people who need as much guidance as they provide.",
      ],
    },
    approach: [
      { title: "Define the role", body: "The starting point is the work, the team and the gap to be filled." },
      { title: "Join the team", body: "Engineers work inside your squad, with the same rituals and the same goals." },
      {
        title: "Pass it on",
        body: "Knowledge transfer happens through pairing and documentation during the engagement.",
      },
    ],
    faqs: [
      { q: "Which roles can you provide?", a: "Senior engineers, tech leads and specialists." },
      {
        q: "Where is your team based?",
        a: "Our offices are in Toronto, Vancouver and Phoenix, and we partner with teams worldwide.",
      },
      { q: "Do your engineers use our tools?", a: "Yes. They work with your tools and your process." },
    ],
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
        body: "Response and resolution targets set out in a service level agreement.",
      },
      {
        title: "Security and dependency updates",
        body: "Regular, tested updates in place of one large catch-up.",
      },
      {
        title: "Continuous improvement backlog",
        body: "A prioritized list of improvements that keeps the product moving.",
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
        body: "The work starts with the code, the infrastructure and their history, to see what is fragile and what is critical.",
      },
      {
        title: "Set the watch",
        body: "Monitoring, alerting and response targets are set to match how critical the system is.",
      },
      { title: "Keep improving", body: "Updates and enhancements are worked through in priority order." },
    ],
    faqs: [
      {
        q: "Can you support software you did not build?",
        a: "Yes. The service is for live products, whoever built them.",
      },
      { q: "What does the SLA cover?", a: "Response and resolution. The targets are set out in the agreement itself." },
      { q: "Can support include new features?", a: "Yes. Prioritized enhancements are part of the service." },
    ],
  },
];

export const getService = (slug: string) => services.find((s) => s.slug === slug);
export const isServiceSlug = (v: unknown): v is ServiceSlug => serviceSlugs.includes(v as ServiceSlug);
