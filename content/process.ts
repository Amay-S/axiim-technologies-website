export const stages = [
  {
    title: "Discover",
    body: "We learn the problem from the people closest to it, and look hard at what already exists.",
    youGet: "A written view of the problem, the risks and the first release worth building.",
    fromYou: "Access to users, data and the people who make decisions.",
  },
  {
    title: "Design",
    body: "Flows, interfaces and architecture are worked out together, then tested before anything expensive is built.",
    youGet: "A tested prototype, a technical plan and a clear roadmap.",
    fromYou: "Quick, honest feedback and one person who can settle questions.",
  },
  {
    title: "Build",
    body: "Senior engineers deliver in short sprints. You see working software every time, along with whatever is not going to plan.",
    youGet: "Shippable increments, regular demos and documentation as we go.",
    fromYou: "A product owner who joins demos and sets priorities.",
  },
  {
    title: "Launch",
    body: "We release in stages with monitoring in place and a rollback path that has been tried.",
    youGet: "A controlled release, runbooks and a team that knows how to use them.",
    fromYou: "Agreement on what a good launch looks like, and who needs to know.",
  },
  {
    title: "Operate",
    body: "We watch how the product behaves in real use, keep it healthy and feed what we learn into the next release.",
    youGet: "Monitoring, updates and a prioritized improvement backlog.",
    fromYou: "What you hear from customers and where the business is heading.",
  },
] as const;

export const engagements = [
  {
    title: "Full product partnership",
    body: "One team across product, design and engineering, from discovery through operation.",
    fit: "You need a product built and do not have a team to build it.",
    service: "product-engineering",
  },
  {
    title: "Focused project",
    body: "A defined outcome with a clear start and finish, such as a new pipeline or a design system.",
    fit: "You know the problem and want it solved well.",
    service: "cloud-devops",
  },
  {
    title: "Embedded engineers",
    body: "Senior engineers, tech leads or specialists who join your squads and work your way.",
    fit: "You have a team and a plan, and need capacity or a specific skill.",
    service: "staff-augmentation",
  },
  {
    title: "Ongoing support",
    body: "Monitoring, updates and prioritized enhancements for a product that is already live.",
    fit: "You want your product looked after by people who know it.",
    service: "support-maintenance",
  },
] as const;

export const afterYouWrite = [
  { title: "We read it", body: "Your message goes to a person on our team. You will hear back within 1 business day." },
  {
    title: "We talk",
    body: "A short call to understand what you are building, what is in the way and when it matters.",
  },
  {
    title: "You get a clear next step",
    body: "A suggested way to start. If we are not the right fit, we will say so.",
  },
] as const;
