export const stages = [
  {
    title: "Discover",
    body: "Understand the problem, the people it affects and what already exists.",
    youGet: "A shared view of the problem, the risks and the first release.",
    fromYou: "Access to users, data and the people who make decisions.",
  },
  {
    title: "Design",
    body: "Work out flows, interfaces and architecture together, before the expensive part.",
    youGet: "Prototypes, a technical plan and a clear roadmap.",
    fromYou: "Feedback, and someone who can settle questions.",
  },
  {
    title: "Build",
    body: "Deliver working software in sprints, with demos along the way.",
    youGet: "Shippable increments, demos and documentation.",
    fromYou: "A product owner who sets priorities.",
  },
  {
    title: "Launch",
    body: "Release with monitoring in place and a way back if something is wrong.",
    youGet: "A release plan, a rollback path and runbooks.",
    fromYou: "Agreement on what a good launch looks like.",
  },
  {
    title: "Operate",
    body: "Keep the product healthy and feed what real use teaches into the next release.",
    youGet: "Monitoring, updates and an improvement backlog.",
    fromYou: "What you hear from customers.",
  },
] as const;

export const engagements = [
  {
    title: "Full product partnership",
    body: "One team across product, design and engineering, from discovery through operation.",
    fit: "You need a product built, from the first idea onward.",
    shape: "partnership",
    service: "product-engineering",
  },
  {
    title: "Focused project",
    body: "A defined outcome with a clear start and finish, such as a new pipeline or a design system.",
    fit: "You know the problem and want it solved well.",
    shape: "project",
    service: "cloud-devops",
  },
  {
    title: "Embedded engineers",
    body: "Senior engineers, tech leads or specialists who join your squads and work your way.",
    fit: "You have a team and a plan, and need capacity or a specific skill.",
    shape: "embedded",
    service: "staff-augmentation",
  },
  {
    title: "Ongoing support",
    body: "Monitoring, updates and prioritized enhancements for a product that is already live.",
    fit: "Your product is live and needs steady engineering care.",
    shape: "support",
    service: "support-maintenance",
  },
] as const;

export const afterYouWrite = [
  { title: "We read it", body: "Your message goes to our team inbox." },
  { title: "We reply", body: "Within 1 business day, Monday to Friday." },
  { title: "We talk it through", body: "What you are building, what is in the way and when it matters." },
] as const;
