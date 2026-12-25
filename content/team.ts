/** Add `photo: "/team/name.jpg"` (square, 800px or larger) to replace the initials. */
export type TeamMember = { name: string; initials: string; role: string; bio: string; photo?: string };

export const team: TeamMember[] = [
  {
    name: "Amay Shah",
    initials: "AS",
    role: "Full stack engineer",
    bio: "Product and engineering leader focused on building teams that ship with clarity.",
  },
  {
    name: "Karamjeet Kaur",
    initials: "KK",
    role: "Adobe AEM full stack developer",
    bio: "Adobe AEM full stack engineer experienced in building scalable, cloud-based digital experiences.",
  },
];
