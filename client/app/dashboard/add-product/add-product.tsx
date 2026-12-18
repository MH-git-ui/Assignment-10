import Link from "next/link";
import { redirect } from "next/navigation";
import { fetchProductOptions } from "../../../lib/seller-products";
import { AddProductForm } from "./add-product-form";
import "./add-product.css";

export async function AddProduct({ cookie }: { cookie: string | null }) {
  const result = await fetchProductOptions(cookie);
  if (!result.ok) {
    if (result.status === 401) redirect("/login");
    return <section className="add-product-panel"><p>{result.error}</p><Link className="add-product-back" href="/dashboard/seller">Back to dashboard</Link></section>;
  }

  if (result.options.categories.length === 0) return <section className="add-product-panel"><p>There are no active product categories available.</p><a className="add-product-back" href="/dashboard/seller/products/add">Try again</a></section>;

  return <AddProductForm options={result.options} />;
}
