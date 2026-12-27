import en from "./en.json";
import he from "./he.json";

export type Copy = typeof en;
export type Language = "en" | "he";

export const copy: Record<Language, Copy> = { en, he };
