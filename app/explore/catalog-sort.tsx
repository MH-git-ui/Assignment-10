"use client";

const sortOptions = {
  newest: "Recently added",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  "best-selling": "Best selling",
};

export function CatalogSort({ value }: { value?: string }) {
  const selected = value && Object.hasOwn(sortOptions, value) ? value : "newest";
  return (
    <label className="catalog-sort">
      Sort by
      <select name="sort" defaultValue={selected} onChange={(event) => event.currentTarget.form?.requestSubmit()}>
        {Object.entries(sortOptions).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
      </select>
    </label>
  );
}
