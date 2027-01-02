import { describe, expect, it } from "vitest";
import { isAccountNavItemActive } from "@/modules/account/account-shell-nav";

function params(section: string | null) {
  return { get: (key: string) => (key === "section" ? section : null) };
}

describe("account-shell-nav", () => {
  it("activates Overview only on exact /account", () => {
    expect(isAccountNavItemActive("/account", "/account")).toBe(true);
    expect(isAccountNavItemActive("/account", "/account/profile")).toBe(false);
  });

  it("activates academy dashboard and course workspace", () => {
    expect(isAccountNavItemActive("/academy/dashboard", "/academy/dashboard")).toBe(true);
    expect(
      isAccountNavItemActive("/academy/dashboard", "/academy/dashboard/2d-character-animation-fundamentals"),
    ).toBe(true);
    expect(isAccountNavItemActive("/academy/billing", "/academy/billing")).toBe(true);
    expect(
      isAccountNavItemActive("/academy/billing", "/academy/billing/invoices/00000000-0000-4000-8000-000000000001"),
    ).toBe(true);
  });

  it("activates store orders vs downloads sections", () => {
    expect(isAccountNavItemActive("/store/account?section=orders", "/store/account", params("orders"))).toBe(
      true,
    );
    expect(
      isAccountNavItemActive("/store/account?section=downloads", "/store/account", params("orders")),
    ).toBe(false);
    expect(
      isAccountNavItemActive("/store/account?section=downloads", "/store/account", params("downloads")),
    ).toBe(true);
    expect(isAccountNavItemActive("/store/account?section=downloads", "/store/account", params(null))).toBe(
      true,
    );
  });

  it("activates account profile and settings routes", () => {
    expect(isAccountNavItemActive("/account/profile", "/account/profile")).toBe(true);
    expect(isAccountNavItemActive("/account/settings", "/account/settings")).toBe(true);
    expect(isAccountNavItemActive("/account/profile", "/account")).toBe(false);
  });

  it("handles orders and downloads pathnames during redirect", () => {
    expect(isAccountNavItemActive("/account/orders", "/account/orders")).toBe(true);
    expect(isAccountNavItemActive("/account/downloads", "/account/downloads")).toBe(true);
    expect(isAccountNavItemActive("/account", "/account/orders")).toBe(false);
  });

  it("does not confuse /account with unrelated prefixes", () => {
    expect(isAccountNavItemActive("/account", "/accounting")).toBe(false);
  });
});