"use client";

import { CheckCircle2, FileUp, ImageIcon, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { useRef, useState } from "react";
import type { ProductOptions, SubmittedProduct } from "../../../lib/seller-products";
import type { ManagedProductDetail } from "../../../lib/product-management";

function fileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 102.4) / 10} KB`;
  return `${Math.round(bytes / (1024 * 1024) * 10) / 10} MB`;
}

function priceValue(minorUnits: number | null | undefined) {
  if (minorUnits === undefined || minorUnits === null) return "";
  return `${Math.floor(minorUnits / 100)}.${String(minorUnits % 100).padStart(2, "0")}`;
}

export function AddProductForm({ options, initialProduct, backHref }: { options: ProductOptions; initialProduct?: ManagedProductDetail; backHref?: string }) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [product, setProduct] = useState<(SubmittedProduct & { changed?: boolean }) | null>(null);
  const submissionKey = useRef<string | null>(null);
  const fileRequired = !initialProduct?.hasProductFile;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    if ((!file && fileRequired) || (file && (file.size === 0 || file.size > options.maxProductBytes))) {
      setError(`Choose a digital file up to ${fileSize(options.maxProductBytes)}.`);
      return;
    }
    const extension = file?.name.split(".").at(-1)?.toLowerCase() ?? "";
    if (file && !options.allowedFileTypes.includes(extension)) {
      setError("Choose a supported digital product file type.");
      return;
    }
    if (!file) form.delete("productFile");
    if (initialProduct) {
      form.set("expectedStatus", initialProduct.status);
      form.set("expectedRevision", String(initialProduct.revision));
    } else {
      submissionKey.current ??= crypto.randomUUID();
      form.set("submissionKey", submissionKey.current);
    }
    setBusy(true);
    setError("");

    try {
      const response = await fetch(initialProduct ? `/api/seller/products/${initialProduct.id}` : "/api/seller/products", { method: initialProduct ? "PATCH" : "POST", body: form });
      const result = await response.json();
      if (!response.ok) {
        setError(typeof result.error === "string" ? result.error : "Could not save the product. Try again.");
        return;
      }
      setProduct(result.product);
      if (initialProduct) router.refresh();
    } catch {
      setError("The upload could not be completed. You can retry.");
    } finally {
      setBusy(false);
    }
  }

  if (product) {
    return (
      <section className="add-product-panel add-product-success" aria-label={initialProduct ? "Product update confirmed" : "Product submission confirmed"}>
        <CheckCircle2 size={34} strokeWidth={1.7} aria-hidden="true" />
        <h2>{product.name}</h2>
        <p role="status">{initialProduct ? (product.changed ? "Product updated successfully. Your product is pending Admin review." : "No changes to save.") : (product.status === "pending" ? "Product submitted successfully. Your product is pending Admin review." : `This product has already been submitted. Current status: ${product.status}.`)}</p>
        <div className="add-product-actions">
          {!initialProduct && <button type="button" className="add-product-primary" onClick={() => { setProduct(null); setFile(null); submissionKey.current = null; }}>Submit another product</button>}
          <Link className="add-product-back" href={backHref ?? "/dashboard/seller"}>{initialProduct ? "Back to product details" : "Back to dashboard"}</Link>
        </div>
      </section>
    );
  }

  return (
    <form className="add-product-form" method="post" encType="multipart/form-data" onSubmit={submit} aria-busy={busy}>
      <fieldset className="add-product-panel" disabled={busy}>
        <legend>Product information</legend>
        <div className="add-product-fields two-cols">
          <label className="add-product-field">Product name<input name="name" minLength={2} maxLength={120} required defaultValue={initialProduct?.name} placeholder="e.g. Studio UI Kit" /></label>
          <div className="add-product-field">
            <label htmlFor="product-category">Category</label>
            <select id="product-category" name="category" required defaultValue={initialProduct?.category ?? ""}>
              <option value="" disabled>Select an active category</option>
              {initialProduct && !options.categories.some(({ slug }) => slug === initialProduct.category) && (
                <option disabled value={initialProduct.category}>{initialProduct.categoryName ?? initialProduct.category} (inactive)</option>
              )}
              {options.categories.map(({ slug, name }) => <option key={slug} value={slug}>{name}</option>)}
            </select>
          </div>
          <label className="add-product-field wide">Short description<input name="shortDescription" minLength={10} maxLength={240} required defaultValue={initialProduct?.shortDescription} placeholder="A short introduction to the product" /></label>
          <label className="add-product-field wide">Full description<textarea name="description" minLength={20} maxLength={5000} rows={5} required defaultValue={initialProduct?.description} placeholder="Describe what's included, how it works and who it is for." /></label>
        </div>
      </fieldset>

      <fieldset className="add-product-panel" disabled={busy}>
        <legend>Preview images</legend>
        <div className="add-product-fields">
          <label className="add-product-field"><span><ImageIcon size={16} aria-hidden="true" /> Thumbnail image URL</span><input name="thumbnailUrl" type="url" required maxLength={2048} defaultValue={initialProduct?.thumbnailUrl} placeholder="https://example.com/thumbnail.webp" /></label>
          <label className="add-product-field">Preview image URLs<textarea name="previewImageUrls" rows={3} required maxLength={12500} defaultValue={initialProduct?.previewImageUrls.join("\n")} placeholder="One image URL per line" /><small>Add one to six public image URLs.</small></label>
        </div>
      </fieldset>

      <fieldset className="add-product-panel" disabled={busy}>
        <legend>Digital product file</legend>
        <div className="add-product-upload">
          <FileUp size={28} strokeWidth={1.6} aria-hidden="true" />
          <label className="add-product-file-label">{fileRequired ? "Choose digital product file" : "Replace digital product file (optional)"}
            <input name="productFile" type="file" required={fileRequired} accept={options.allowedFileTypes.map((type) => `.${type}`).join(",")} onChange={(event) => setFile(event.target.files?.[0] ?? null)} />
          </label>
          {initialProduct?.hasProductFile && <p>Current file: {initialProduct.fileType.toUpperCase()} · {fileSize(initialProduct.fileSizeBytes)}. Leave empty to keep it.</p>}
          <p>{file ? `${file.name} · ${fileSize(file.size)}` : `Maximum ${fileSize(options.maxProductBytes)} · ${options.allowedFileTypes.map((type) => type.toUpperCase()).join(", ")}`}</p>
        </div>
        <p className="add-product-private"><ShieldCheck size={17} aria-hidden="true" /> Your digital file is stored privately and its file type and size are detected automatically.</p>
      </fieldset>

      <fieldset className="add-product-panel" disabled={busy}>
        <legend>Pricing and discovery</legend>
        <div className="add-product-fields two-cols">
          <label className="add-product-field">Regular price<input name="price" type="number" min="0" step="0.01" required defaultValue={priceValue(initialProduct?.priceInMinorUnits)} placeholder="0.00" /></label>
          <label className="add-product-field"><span>Discount price <small>(optional)</small></span><input name="discountPrice" type="number" min="0" step="0.01" defaultValue={priceValue(initialProduct?.discountPriceInMinorUnits)} placeholder="0.00" /></label>
          <label className="add-product-field wide">Tags<input name="tags" maxLength={450} required defaultValue={initialProduct?.tags.join(", ")} placeholder="dashboard, design, templates" /><small>Enter up to 10 comma-separated tags.</small></label>
          <label className="add-product-field wide"><span>Compatible software <small>(optional)</small></span><input name="software" maxLength={450} defaultValue={initialProduct?.software.join(", ")} placeholder="Figma, Photoshop" /></label>
        </div>
      </fieldset>

      <div className="add-product-actions">
        {error && <p className="add-product-error" role="alert">{error}</p>}
        <button className="add-product-primary" type="submit" disabled={busy}>{busy ? "Uploading and submitting…" : initialProduct ? "Save changes" : "Submit for approval"}</button>
        {backHref && <Link className="add-product-back" href={backHref}>Cancel</Link>}
        <p className="add-product-help">{initialProduct ? "Saved changes require Admin approval before the product appears in the public catalog." : "New products require Admin approval before appearing in the public catalog."}</p>
      </div>
    </form>
  );
}
