export const site = {
  email: "orelchalfon12@gmail.com",
  phoneHref: "tel:+972526365123",
  mapHref: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("אבני חפץ")}`,
  github: "https://github.com/orelchalfon",
  kasp: "https://kasp-web.kasp.workers.dev/",
  linkedin: "https://www.linkedin.com/in/orelchalfon",
};

export const stopIds = ["database", "server", "web", "mobile", "motion"] as const;
export type StopId = (typeof stopIds)[number];

/** Stops each project uses, checked against its public repository or live site. */
export const projectStops: Record<"kasp", StopId[]> = {
  kasp: ["database", "server", "web", "motion"],
};
