import type { Role } from "../../lib/roles";

type DashboardSection = { path: string; label: string };

const common = [{ path: "", label: "Overview" }];
export const dashboardSections: Record<Role, DashboardSection[]> = {
  buyer: [
    ...common,
    { path: "purchases", label: "My purchases" },
    { path: "reviews", label: "My reviews" },
    { path: "profile", label: "Profile" },
  ],
  seller: [
    ...common,
    { path: "products/add", label: "Add product" },
    { path: "products", label: "My products" },
    { path: "sales", label: "Sales" },
    { path: "earnings", label: "Earnings" },
    { path: "reviews", label: "Reviews" },
    { path: "profile", label: "Profile" },
  ],
  admin: [
    ...common,
    { path: "users", label: "User management" },
    { path: "sellers", label: "Seller applications" },
    { path: "products", label: "Product management" },
    { path: "categories", label: "Category management" },
    { path: "orders", label: "Order management" },
    { path: "payments", label: "Payment management" },
    { path: "reviews", label: "Review management" },
  ],
};
