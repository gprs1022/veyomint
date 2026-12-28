/** When `/contact` should render the animation wizard instead of generic ContactForm. */
export function shouldUseCreativeEnquiryWizard(params: {
  studio?: string;
  inquiryType?: string;
}): boolean {
  if (params.studio !== "creative") return false;
  const t = params.inquiryType?.toLowerCase();
  if (!t) return true;
  if (t === "animation") return true;
  if (t === "hire") return false;
  if (t === "product_support") return false;
  if (t.includes("academy") || t.includes("course")) return false;
  return true;
}