import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { fetchManagedProduct, managementHref } from "../../../lib/product-management";
import type { ManagementFilters } from "../../../lib/product-management";
import { fetchProductOptions } from "../../../lib/seller-products";
import { AddProductForm } from "../add-product/add-product-form";
import "../add-product/add-product.css";

export async function EditProduct({ id, cookie, filters }: { id: string; cookie: string | null; filters: ManagementFilters }) {
  const [result, options] = await Promise.all([fetchManagedProduct("seller", id, cookie), fetchProductOptions(cookie)]);
  const backHref = managementHref("seller", filters, id);
  if (!result.ok) {
    if (result.status === 401) redirect("/login");
    if (result.status === 403) redirect("/unauthorized");
    if (result.status === 404) notFound();
    return <section className="add-product-panel"><p>{result.error}</p><Link className="add-product-back" href={backHref}>Back to product details</Link></section>;
  }
  if (!options.ok) {
    if (options.status === 401) redirect("/login");
    if (options.status === 403) redirect("/unauthorized");
    return <section className="add-product-panel"><p>{options.error}</p><Link className="add-product-back" href={backHref}>Back to product details</Link></section>;
  }
  if (options.options.categories.length === 0) return <section className="add-product-panel"><p>There are no active product categories available.</p><Link className="add-product-back" href={backHref}>Back to product details</Link></section>;

  return <AddProductForm key={id} options={options.options} initialProduct={result.data.product} backHref={backHref} />;
}
