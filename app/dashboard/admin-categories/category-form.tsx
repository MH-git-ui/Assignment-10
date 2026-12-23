"use client";

import { useActionState, useState } from "react";
import type { Category, CategoryFormState } from "../../../lib/admin-categories";
import { saveCategory } from "./actions";

const initialState: CategoryFormState = {};

function Fields({ category }: { category?: Category }) {
  const [name, setName] = useState(category?.name ?? "");
  const [slug, setSlug] = useState("");
  const [active, setActive] = useState(category?.active ?? true);

  return (
    <div className="category-fields">
      <label>Category name
        <input name="name" required maxLength={64} value={name} onChange={(event) => setName(event.target.value)} />
      </label>
      {category ? (
        <label>Status
          <select name="active" value={String(active)} onChange={(event) => setActive(event.target.value === "true")}>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
        </label>
      ) : (
        <label>Slug (optional)
          <input name="slug" maxLength={64} pattern="[a-z0-9]+(-[a-z0-9]+)*" placeholder="Generated from the name" value={slug} onChange={(event) => setSlug(event.target.value)} />
        </label>
      )}
    </div>
  );
}

export function CategoryForm({ category }: { category?: Category }) {
  const [state, action, pending] = useActionState(saveCategory.bind(null, category ? { slug: category.slug, revision: category.revision } : null), initialState);
  const saved = category && state.saved && state.saved.revision >= category.revision ? state.saved : category;
  const button = category ? "Save category" : "Add category";

  return (
    <form className="category-form" action={action} aria-busy={pending}>
      <fieldset disabled={pending}>
        <Fields key={saved?.revision ?? state.saved?.slug ?? "new"} category={saved} />
        <div className="category-form-actions">
          <button className="management-primary" type="submit">{pending ? "Saving…" : button}</button>
          {state.error && <p className="category-error" role="alert">{state.error}</p>}
          {!pending && !state.error && state.saved && <p role="status">{category ? "Category saved." : `${state.saved.name} added.`}</p>}
        </div>
      </fieldset>
    </form>
  );
}
