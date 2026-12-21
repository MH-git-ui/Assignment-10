import { ChevronDown } from "lucide-react";
import Link from "next/link";
import type { CatalogCategory } from "../../lib/catalog-api";
import { categoryLabel, exploreHref } from "./catalog";
import type { CatalogQuery } from "./catalog";

export function CatalogFilters({ query, categories }: { query: CatalogQuery; categories: CatalogCategory[] | null }) {
  const active = query.category || query.fileType || query.minPrice || query.maxPrice || query.minRating;
  const resetHref = exploreHref({ q: query.q, sort: query.sort, pageSize: query.pageSize });
  const currentCategory = query.category;
  const showCurrentCategory = currentCategory && !categories?.some(({ slug }) => slug === currentCategory);

  return (
    <details className="catalog-filters" open>
      <summary>Filters <ChevronDown size={18} aria-hidden="true" /></summary>
      <div className="catalog-filter-fields">
        <div className="catalog-field">
          <label htmlFor="catalog-category">Category</label>
          <select id="catalog-category" name="category" defaultValue={currentCategory ?? ""} aria-describedby={categories === null ? "catalog-categories-error" : undefined}>
            <option value="">Any category</option>
            {showCurrentCategory && <option value={currentCategory} hidden>{categoryLabel(currentCategory)}</option>}
            {categories?.map(({ slug, name }) => <option key={slug} value={slug}>{name}</option>)}
          </select>
          {categories === null && <p className="catalog-filter-note" id="catalog-categories-error">Category choices are temporarily unavailable.</p>}
        </div>
        <label className="catalog-field">
          File type
          <input name="fileType" list="catalog-file-types" maxLength={64} placeholder="Any file type" defaultValue={query.fileType} autoComplete="off" />
          <datalist id="catalog-file-types">
            {["fig", "zip", "svg", "png", "pdf", "psd", "pptx"].map((type) => <option key={type} value={type} />)}
          </datalist>
        </label>
        <fieldset className="catalog-prices">
          <legend>Price range</legend>
          <label className="catalog-field">
            <span className="sr-only">Minimum price</span>
            <input type="number" name="minPrice" min="0" step="0.01" placeholder="Min" defaultValue={query.minPrice} />
          </label>
          <label className="catalog-field">
            <span className="sr-only">Maximum price</span>
            <input type="number" name="maxPrice" min="0" step="0.01" placeholder="Max" defaultValue={query.maxPrice} />
          </label>
        </fieldset>
        <label className="catalog-field">
          Minimum rating
          <input type="number" name="minRating" min="0" max="5" step="0.01" placeholder="Any rating" defaultValue={query.minRating} />
        </label>
        <button className="catalog-button" type="submit">Apply filters</button>
        {active && <Link className="catalog-reset" href={resetHref}>Clear filters</Link>}
      </div>
    </details>
  );
}
