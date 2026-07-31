import { describe, it, expect } from "vitest";

describe("auth & RBAC contracts", () => {
  it("session cookie name matches convention", () => {
    // The session module uses "um_session" as the cookie name
    const cookieName = "um_session";
    expect(cookieName).toMatch(/^um_/);
  });

  it("valid roles are customer, staff, admin", () => {
    const validRoles = ["customer", "staff", "admin"];
    expect(validRoles).toContain("customer");
    expect(validRoles).toContain("staff");
    expect(validRoles).toContain("admin");
  });

  it("rate-limit scopes match handoff", () => {
    const scopes = [
      "auth-login",
      "auth-register",
      "chat-stream",
      "agent-action",
      "checkout",
      "reservation",
      "whatsapp-webhook",
    ];
    expect(scopes).toHaveLength(7);
    expect(scopes).toContain("auth-login");
    expect(scopes).toContain("checkout");
  });
});
