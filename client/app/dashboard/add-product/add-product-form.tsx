"use client";

import { CheckCircle2, FileUp, ImageIcon, ShieldCheck } from "lucide-react";
import Link from "next/link";
import type { FormEvent } from "react";
import { useRef, useState } from "react";
import type { ProductOptions, SubmittedProduct } from "../../../lib/seller-products";

function fileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 102.4) / 10} KB`;
  return `${Math.round(bytes / (1024 * 1024) * 10) / 10} MB`;
}

export function AddProductForm({ options }: { options: ProductOptions }) {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [product, setProduct] = useState<SubmittedProduct | null>(null);
  const submissionKey = useRef<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    if (!file || file.size === 0 || file.size > options.maxProductBytes) {
      setError(`Choose a digital file up to ${fileSize(options.maxProductBytes)}.`);
      return;
    }
    const extension = file.name.split(".").at(-1)?.toLowerCase() ?? "";
    if (!options.allowedFileTypes.includes(extension)) {
      setError("Choose a supported digital product file type.");
      return;
    }
    submissionKey.current ??= crypto.randomUUID();
    form.set("submissionKey", submissionKey.current);
    setBusy(true);
    setError("");

    try {
      const response = await fetch("/api/seller/products", { method: "POST", body: form });
      const result = await response.json();
      if (!response.ok) {
        setError(typeof result.error === "string" ? result.error : "Product submission failed. Try again.");
        return;
      }
      setProduct(result.product);
    } catch {
      setError("The upload could not be completed. You can retry.");
    } finally {
      setBusy(false);
    }
  }

  if (product) {
    return (
      <section className="add-product-panel add-product-success" aria-label="Product submission confirmed">
        <CheckCircle2 size={34} strokeWidth={1.7} aria-hidden="true" />
        <h2>{product.name}</h2>
        <p role="status">{product.status === "pending" ? "Product submitted successfully. Your product is pending Admin review." : `This product has already been submitted. Current status: ${product.status}.`}</p>
        <div className="add-product-actions">
          <button type="button" className="add-product-primary" onClick={() => { setProduct(null); setFile(null); submissionKey.current = null; }}>Submit another product</button>
          <Link className="add-product-back" href="/dashboard/seller">Back to dashboard</Link>
        </div>
      </section>
    );
  }

  return (
    <form className="add-product-form" method="post" encType="multipart/form-data" onSubmit={submit} aria-busy={busy}>
      <fieldset className="add-product-panel" disabled={busy}>
        <legend>Product information</legend>
        <div className="add-product-fields two-cols">
          <label className="add-product-field">Product name<input name="name" minLength={2} maxLength={120} required placeholder="e.g. Studio UI Kit" /></label>
          <div className="add-product-field"><label htmlFor="product-category">Category</label><select id="product-category" name="category" required defaultValue=""><option value="" disabled>Select an active category</option>{options.categories.map(({ slug, name }) => <option key={slug} value={slug}>{name}</option>)}</select></div>
          <label className="add-product-field wide">Short description<input name="shortDescription" minLength={10} maxLength={240} required placeholder="A short introduction to the product" /></label>
          <label className="add-product-field wide">Full description<textarea name="description" minLength={20} maxLength={5000} rows={5} required placeholder="Describe what's included, how it works and who it is for." /></label>
        </div>
      </fieldset>

      <fieldset className="add-product-panel" disabled={busy}>
        <legend>Preview images</legend>
        <div className="add-product-fields">
          <label className="add-product-field"><span><ImageIcon size={16} aria-hidden="true" /> Thumbnail image URL</span><input name="thumbnailUrl" type="url" required maxLength={2048} placeholder="https://example.com/thumbnail.webp" /></label>
          <label className="add-product-field">Preview image URLs<textarea name="previewImageUrls" rows={3} required maxLength={12500} placeholder="One image URL per line" /><small>Add one to six public image URLs.</small></label>
        </div>
      </fieldset>

      <fieldset className="add-product-panel" disabled={busy}>
        <legend>Digital product file</legend>
        <div className="add-product-upload">
          <FileUp size={28} strokeWidth={1.6} aria-hidden="true" />
          <label className="add-product-file-label">Choose digital product file
            <input name="productFile" type="file" required accept={options.allowedFileTypes.map((type) => `.${type}`).join(",")} onChange={(event) => setFile(event.target.files?.[0] ?? null)} />
          </label>
          <p>{file ? `${file.name} · ${fileSize(file.size)}` : `Maximum ${fileSize(options.maxProductBytes)} · ${options.allowedFileTypes.map((type) => type.toUpperCase()).join(", ")}`}</p>
        </div>
        <p className="add-product-private"><ShieldCheck size={17} aria-hidden="true" /> Your digital file is stored privately and its file type and size are detected automatically.</p>
      </fieldset>

      <fieldset className="add-product-panel" disabled={busy}>
        <legend>Pricing and discovery</legend>
        <div className="add-product-fields two-cols">
          <label className="add-product-field">Regular price<input name="price" type="number" min="0" step="0.01" required placeholder="0.00" /></label>
          <label className="add-product-field"><span>Discount price <small>(optional)</small></span><input name="discountPrice" type="number" min="0" step="0.01" placeholder="0.00" /></label>
          <label className="add-product-field wide">Tags<input name="tags" maxLength={450} required placeholder="dashboard, design, templates" /><small>Enter up to 10 comma-separated tags.</small></label>
          <label className="add-product-field wide"><span>Compatible software <small>(optional)</small></span><input name="software" maxLength={450} placeholder="Figma, Photoshop" /></label>
        </div>
      </fieldset>

      <div className="add-product-actions">
        {error && <p className="add-product-error" role="alert">{error}</p>}
        <button className="add-product-primary" type="submit" disabled={busy}>{busy ? "Uploading and submitting…" : "Submit for approval"}</button>
        <p className="add-product-help">New products require Admin approval before appearing in the public catalog.</p>
      </div>
    </form>
  );
}
