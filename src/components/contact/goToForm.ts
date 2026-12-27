/**
 * Puts the contact form at the top of the screen and the cursor where typing
 * continues. Returns false when this page has no form.
 */
export const goToForm = (field: "name" | "message") => {
  const input = document.getElementById(`contact-${field}`);
  if (!input) return false;
  input.closest("form")?.scrollIntoView({ behavior: "instant", block: "start" });
  input.focus({ preventScroll: true });
  return true;
};
