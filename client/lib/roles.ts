export const roles = ["buyer", "seller", "admin"] as const;
export type Role = (typeof roles)[number];

export const roleLabels: Record<Role, string> = {
  buyer: "Buyer",
  seller: "Seller",
  admin: "Admin",
};

export function isRole(role: unknown): role is Role {
  return roles.some((allowedRole) => allowedRole === role);
}

export function dashboardHref(role: Role, section?: string) {
  return `/dashboard/${role}${section ? `/${section}` : ""}`;
}
