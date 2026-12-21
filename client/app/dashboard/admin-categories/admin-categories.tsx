import { Pencil } from "lucide-react";
import { redirect } from "next/navigation";
import { adminCategoriesPath, fetchAdminCategories } from "../../../lib/admin-categories";
import { loginHref } from "../../../lib/auth-return";
import { CategoryForm } from "./category-form";
import "../product-management/product-management.css";
import "./admin-categories.css";

export async function AdminCategories({ cookie }: { cookie: string | null }) {
  const result = await fetchAdminCategories(cookie);
  if (!result.ok) {
    if (result.status === 401) redirect(loginHref(adminCategoriesPath));
    if (result.status === 403) redirect("/unauthorized");
    return <section className="dashboard-panel"><p role="alert">{result.error}</p><a className="dashboard-message-link" href={adminCategoriesPath}>Try again</a></section>;
  }

  return (
    <div className="category-management">
      <section className="management-panel" aria-labelledby="add-category">
        <h2 id="add-category">Add category</h2>
        <CategoryForm />
      </section>
      <section className="management-panel" aria-labelledby="catalog-categories">
        <h2 id="catalog-categories">Product categories</h2>
        <p>Sellers can select active categories for new products. Existing products keep their category when it becomes inactive.</p>
        {result.data.categories.length ? (
          <ul className="category-list">
            {result.data.categories.map((category) => (
              <li key={category.slug}>
                <details>
                  <summary>
                    <span className="category-name"><strong>{category.name}</strong><small>{category.slug}</small></span>
                    <span className={`management-status ${category.active ? "status-approved" : "status-archived"}`}>{category.active ? "Active" : "Inactive"}</span>
                    <span className="category-edit"><Pencil size={16} aria-hidden="true" /> Edit<span className="sr-only"> {category.name}</span></span>
                  </summary>
                  <CategoryForm category={category} />
                </details>
              </li>
            ))}
          </ul>
        ) : <p>No categories yet.</p>}
      </section>
    </div>
  );
}
