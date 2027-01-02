/** Account sidebar active state: Overview is exact `/account` only; nested routes use prefix match. */
export function isAccountNavItemActive(
  href: string,
  activePath: string,
  searchParams?: Pick<URLSearchParams, "get"> | null,
): boolean {
  const section = searchParams?.get("section") ?? null;

  if (href === "/account") {
    return activePath === "/account";
  }
  if (href === "/academy/dashboard") {
    return activePath === "/academy/dashboard" || activePath.startsWith("/academy/dashboard/");
  }
  if (href === "/academy/billing") {
    return activePath === "/academy/billing" || activePath.startsWith("/academy/billing");
  }
  if (href === "/store/account?section=orders") {
    return activePath === "/store/account" && section === "orders";
  }
  if (href === "/store/account?section=downloads") {
    return activePath === "/store/account" && section !== "orders";
  }
  if (href === "/store/account") {
    return activePath === "/store/account" || activePath.startsWith("/store/account/");
  }

  return activePath === href || activePath.startsWith(`${href}/`);
}