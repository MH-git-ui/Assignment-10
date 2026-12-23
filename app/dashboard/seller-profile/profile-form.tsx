"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useActionState, useState } from "react";
import { ProductImage } from "../../../components/product-image";
import type { ProfileActionState, SellerProfile } from "../../../lib/seller-profile";
import { saveSellerProfile } from "./actions";

const initialState: ProfileActionState = {};

export function ProfileForm({ profile, accountEmail, profileHref, publicHref }: {
  profile: SellerProfile;
  accountEmail: string;
  profileHref: string;
  publicHref: string;
}) {
  const [state, action, pending] = useActionState(saveSellerProfile, initialState, profileHref);
  const [draft, setDraft] = useState(profile);
  const saved = state.profile ?? profile;

  return (
    <section className="dashboard-panel seller-profile-panel" aria-label="Edit seller profile">
      <div className="seller-profile-summary">
        <div className="seller-profile-photo"><ProductImage src={saved.image} alt="" loading="eager" /></div>
        <div>
          <h2>{profile.storeName}</h2>
          <Link className="dashboard-message-link" href={publicHref}>View public store <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
      </div>
      <form className="seller-profile-form" action={action} aria-busy={pending}>
        <input type="hidden" name="revision" value={saved.revision} />
        <fieldset disabled={pending}>
          <legend>Account</legend>
          <div className="seller-profile-fields">
            <label>Account display name
              <input name="name" autoComplete="name" required maxLength={80} value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
            </label>
            <label>Sign-in email
              <input type="email" value={accountEmail} readOnly />
            </label>
          </div>
        </fieldset>
        <fieldset disabled={pending}>
          <legend>Public store</legend>
          <label>Profile photo URL
            <input name="image" type="url" maxLength={2048} placeholder="https://" value={draft.image} onChange={(event) => setDraft({ ...draft, image: event.target.value })} />
          </label>
          <div className="seller-profile-field">
            <label htmlFor="seller-bio">Bio</label>
            <textarea id="seller-bio" name="bio" rows={4} maxLength={1500} value={draft.bio} onChange={(event) => setDraft({ ...draft, bio: event.target.value })} />
          </div>
          <p className="seller-profile-hint" id="public-contact-hint">Contact details are optional and visible to everyone on your store page.</p>
          <div className="seller-profile-fields" aria-describedby="public-contact-hint">
            <label>Public email
              <input name="contactEmail" type="email" maxLength={254} value={draft.contactEmail} onChange={(event) => setDraft({ ...draft, contactEmail: event.target.value })} />
            </label>
            <label>Public phone
              <input name="contactPhone" type="tel" maxLength={32} value={draft.contactPhone} onChange={(event) => setDraft({ ...draft, contactPhone: event.target.value })} />
            </label>
          </div>
          <label>Website or portfolio URL
            <input name="websiteUrl" type="url" maxLength={2048} placeholder="https://" value={draft.websiteUrl} onChange={(event) => setDraft({ ...draft, websiteUrl: event.target.value })} />
          </label>
        </fieldset>
        <div className="seller-profile-submit">
          <button type="submit" disabled={pending || state.conflict}>{pending ? "Saving…" : "Save profile"}</button>
          {state.error && <p className="seller-profile-error" role="alert">{state.error}</p>}
          {state.conflict && <a className="dashboard-message-link" href={profileHref}>Reload profile</a>}
          {!pending && !state.error && state.profile && <p role="status">Profile saved.</p>}
        </div>
      </form>
    </section>
  );
}
