import { ArrowLeft, ArrowUpRight, ChevronLeft, ChevronRight, Globe, Mail, Phone } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductImage } from "../../../components/product-image";
import { createPriceFormatter } from "../../../lib/catalog-price";
import { fetchStore, storeHref } from "../../../lib/seller-profile";
import type { PublicStore } from "../../../lib/seller-profile";
import { ProductCard } from "../../explore/catalog-results";
import "../../explore/catalog.css";
import "./store.css";

type StorePageProps = {
  params: Promise<{ sellerId: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
};

async function loadStore({ params, searchParams }: StorePageProps) {
  const [{ sellerId }, { page: rawPage }] = await Promise.all([params, searchParams]);
  const pageNumber = typeof rawPage === "string" && /^[1-9]\d*$/.test(rawPage) ? Number(rawPage) : 1;
  const page = Number.isSafeInteger((pageNumber - 1) * 12) ? pageNumber : 1;
  return { sellerId, page, result: await fetchStore(sellerId, page) };
}

export async function generateMetadata(props: StorePageProps): Promise<Metadata> {
  const { result } = await loadStore(props);
  if (result.status === "missing") return { title: "Store not found" };
  if (result.status === "unavailable") return { title: "Store unavailable" };
  const { store } = result.data;
  return { title: store.storeName, description: store.bio.replace(/\s+/g, " ").slice(0, 155) || undefined };
}

function StoreContacts({ contactEmail, contactPhone, websiteUrl }: PublicStore) {
  if (!contactEmail && !contactPhone && !websiteUrl) return null;
  const [mailbox, domain] = contactEmail.split("@");
  return (
    <ul className="store-contacts" aria-label="Store contact details">
      {contactEmail && (
        <li><a href={`mailto:${encodeURIComponent(mailbox)}@${domain}`}><Mail size={17} aria-hidden="true" /> {contactEmail}</a></li>
      )}
      {contactPhone && (
        <li><a href={`tel:${contactPhone.replace(/[^+\d]/g, "")}`}><Phone size={17} aria-hidden="true" /> {contactPhone}</a></li>
      )}
      {websiteUrl && (
        <li><a href={websiteUrl} rel="noreferrer"><Globe size={17} aria-hidden="true" /> Website <ArrowUpRight size={15} aria-hidden="true" /></a></li>
      )}
    </ul>
  );
}

export default async function StorePage(props: StorePageProps) {
  const { sellerId, page, result } = await loadStore(props);
  if (result.status === "missing") notFound();
  if (result.status === "unavailable") {
    return (
      <section className="store-page frame" aria-labelledby="store-heading">
        <div className="catalog-message">
          <h1 id="store-heading">We couldn’t load this store</h1>
          <p>Try again in a moment.</p>
          <a className="catalog-reset" href={storeHref(sellerId, page)}>Try again</a>
        </div>
      </section>
    );
  }

  const { store, products, pagination } = result.data;
  const { total, totalPages } = pagination;
  const formatPrice = createPriceFormatter();

  return (
    <div className="store-page frame">
      <Link className="store-back" href="/explore"><ArrowLeft size={17} aria-hidden="true" /> Explore products</Link>
      <header className="store-header">
        <div className="store-avatar"><ProductImage src={store.image} alt="" loading="eager" /></div>
        <div className="store-identity">
          <h1>{store.storeName}</h1>
          {store.bio && <p>{store.bio}</p>}
          <StoreContacts {...store} />
        </div>
      </header>
      <section className="store-listings" aria-labelledby="store-products-heading">
        <div className="store-listings-heading">
          <h2 id="store-products-heading">Products</h2>
          <p>{total} {total === 1 ? "listing" : "listings"}</p>
        </div>
        {products.length > 0 ? (
          <>
            <div className="catalog-grid">
              {products.map((product) => <ProductCard key={product.id} product={product} formatPrice={formatPrice} heading="h3" showCreator={false} />)}
            </div>
            {totalPages > 1 && (
              <nav className="catalog-pagination" aria-label="Store product pages">
                {page > 1 && <Link href={storeHref(store.id, page - 1)}><ChevronLeft size={17} aria-hidden="true" /> Previous</Link>}
                <span aria-current="page">Page {page} of {totalPages}</span>
                {page < totalPages && <Link href={storeHref(store.id, page + 1)}>Next <ChevronRight size={17} aria-hidden="true" /></Link>}
              </nav>
            )}
          </>
        ) : (
          <div className="catalog-message">
            <p>{total ? "No products on this page." : "This store has no products available yet."}</p>
            {total > 0 && <Link className="catalog-reset" href={storeHref(store.id, totalPages)}>Go to the last page</Link>}
          </div>
        )}
      </section>
    </div>
  );
}
