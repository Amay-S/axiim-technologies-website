import { services } from "../content/services";
export const routes = [
  "/",
  "/services/",
  ...services.map((s) => `/services/${s.slug}/`),
  "/process/",
  "/about/",
  "/contact/",
  "/privacy/",
  "/terms/",
];
