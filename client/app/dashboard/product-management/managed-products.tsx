import { Search, ArrowUpRight } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ProductImage } from "../../../components/product-image";
import { createPriceFormatter } from "../../../lib/catalog-price";
import { fetchManagedProducts, managementHref, productFilters } from "../../../lib/product-management";
import type { ManagementFilters, ManagementRole } from "../../../lib/product-management";
import { categoryLabel } from "../../explore/catalog";
import { ManagedStatusBadge } from "./status-badge";
import "./product-management.css";

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });

export async function ManagedProducts({ role, cookie, filters }: { role: ManagementRole; cookie: string | null; filters: ManagementFilters }) {
  const result = await fetchManagedProducts(role, filters, cookie);
  if (!result.ok) {
    if (result.status === 401) redirect("/login");
    if (result.status === 403 && role === "admin") redirect("/unauthorized");
    return <section className="management-panel"><p>{result.error}</p><a className="management-link" href={managementHref(role, filters)}>Try again</a></section>;
  }

  const { products, pagination } = result.data;
  const admin = role === "admin";
  const money = createPriceFormatter();

  return (
    <div className="management-list">
      <div className="management-toolbar">
        <Form key={filters.q} action={`/dashboard/${role}/products`} className="management-search" role="search">
          <input type="hidden" name="status" value={filters.status} />
          <Search size={18} aria-hidden="true" />
          <label className="sr-only" htmlFor="managed-products-search">Search managed products</label>
          <input id="managed-products-search" name="q" type="search" maxLength={120} defaultValue={filters.q} placeholder="Search products or categories" />
          <button type="submit" className="management-primary">Search</button>
        </Form>
        {role === "seller" && <Link className="management-primary" href="/dashboard/seller/products/add">Add product</Link>}
      </div>
      <div className="management-toolbar">
        <nav className="management-tabs" aria-label="Filter product status">
          {productFilters.map(({ value, label }) => <Link key={value} aria-current={filters.status === value ? "page" : undefined} href={managementHref(role, { ...filters, status: value, page: 1 })}>{label}</Link>)}
        </nav>
        <span className="management-count">{pagination.total} {pagination.total === 1 ? "product" : "products"}</span>
      </div>
      {products.length > 0 ? (
        <div className="management-table-wrap" role="region" aria-label={admin ? "All submitted products" : "Your submitted products"} tabIndex={0}>
          <table className="management-table">
            <thead><tr>
              <th scope="col">Product</th>{admin && <th scope="col">Seller</th>}
              <th scope="col">Category</th><th scope="col">Price</th>{!admin && <><th scope="col">Sales</th><th scope="col">Rating</th></>}
              <th scope="col">Status</th><th scope="col">Submitted</th><th scope="col">Action</th>
            </tr></thead>
            <tbody>{products.map((product) => (
              <tr key={product.id}>
                <td className="management-product-cell"><div className="management-product-name"><div className="management-thumb"><ProductImage src={product.thumbnailUrl} alt="" /></div><strong>{product.name}</strong></div></td>
                {admin && <td data-label="Seller">{product.seller.displayName}</td>}
                <td data-label="Category">{product.categoryName ?? categoryLabel(product.category)}</td>
                <td data-label="Price" className="management-price">{product.effectivePriceInMinorUnits === 0 ? "Free" : money(product.effectivePriceInMinorUnits)}{product.effectivePriceInMinorUnits < product.priceInMinorUnits && <del>{money(product.priceInMinorUnits)}</del>}</td>
                {!admin && <><td data-label="Sales">{product.totalSales}</td><td data-label="Rating">{product.ratingCount ? product.averageRating.toFixed(1) : "—"}</td></>}
                <td data-label="Status"><ManagedStatusBadge status={product.status} />{!admin && product.rejectionReason && <p className="management-reason-inline">{product.rejectionReason}</p>}</td>
                <td data-label="Submitted"><time dateTime={product.createdAt}>{dateFormat.format(new Date(product.createdAt))}</time></td>
                <td className="management-action-cell"><div className="management-row-actions"><Link className="management-link management-review-link" href={managementHref(role, filters, product.id)} aria-label={`View ${product.name}`}>View details <ArrowUpRight size={15} aria-hidden="true" /></Link>{!admin && <Link className="management-link management-review-link" href={managementHref(role, filters, product.id, true)} aria-label={`Edit ${product.name}`}>Edit</Link>}</div></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      ) : <section className="management-panel"><p>{pagination.total ? "No products on this page." : "No products match these filters."}</p>{pagination.total > 0 && <Link className="management-link" href={managementHref(role, { ...filters, page: 1 })}>Go to first page</Link>}</section>}
      {pagination.totalPages > 1 && (
        <nav className="management-pagination" aria-label="Product management pages">
          {pagination.page > 1 && <Link href={managementHref(role, { ...filters, page: pagination.page - 1 })}>Previous</Link>}
          <span>Page {pagination.page} of {pagination.totalPages}</span>
          {pagination.page < pagination.totalPages && <Link href={managementHref(role, { ...filters, page: pagination.page + 1 })}>Next</Link>}
        </nav>
      )}
    </div>
  );
}
