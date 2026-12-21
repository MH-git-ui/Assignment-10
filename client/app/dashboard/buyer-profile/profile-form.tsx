"use client";

import { useActionState, useState } from "react";
import { ProductImage } from "../../../components/product-image";
import { buyerProfilePath } from "../../../lib/buyer-profile";
import type { BuyerProfile, BuyerProfileState } from "../../../lib/buyer-profile";
import { saveBuyerProfile } from "./actions";

const initialState: BuyerProfileState = {};

function BuyerProfileFields({ profile, pending }: { profile: BuyerProfile; pending: boolean }) {
  const [draft, setDraft] = useState(profile);

  return (
    <fieldset disabled={pending}>
      <input name="revision" type="hidden" value={profile.revision} />
      <div className="buyer-profile-fields">
        <label>Display name
          <input name="name" autoComplete="name" required maxLength={80} value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
        </label>
        <label>Sign-in email
          <input type="email" value={profile.email} readOnly />
        </label>
      </div>
      <label>Profile photo URL
        <input name="image" type="url" maxLength={2048} placeholder="https://" value={draft.image} onChange={(event) => setDraft({ ...draft, image: event.target.value })} />
      </label>
      <label>Phone
        <input name="phone" type="tel" autoComplete="tel" maxLength={32} value={draft.phone} onChange={(event) => setDraft({ ...draft, phone: event.target.value })} />
      </label>
      <div className="buyer-profile-field">
        <label htmlFor="buyer-bio">Bio</label>
        <textarea id="buyer-bio" name="bio" rows={4} maxLength={1500} value={draft.bio} onChange={(event) => setDraft({ ...draft, bio: event.target.value })} />
      </div>
    </fieldset>
  );
}

export function BuyerProfileForm({ profile }: { profile: BuyerProfile }) {
  const [state, action, pending] = useActionState(saveBuyerProfile, initialState, buyerProfilePath);
  const saved = state.profile ?? profile;

  return (
    <section className="dashboard-panel buyer-profile-panel" aria-label="Edit buyer profile">
      <div className="buyer-profile-summary">
        <div className="account-avatar">
          <ProductImage src={saved.image} alt="" loading="eager" />
        </div>
        <h2>{saved.name}</h2>
      </div>
      <form className="buyer-profile-form" action={action} aria-busy={pending}>
        <BuyerProfileFields key={saved.revision} profile={saved} pending={pending} />
        <div className="buyer-profile-submit">
          <button type="submit" disabled={pending || state.conflict}>{pending ? "Saving…" : "Save profile"}</button>
          {state.error && <p className="buyer-profile-error" role="alert">{state.error}</p>}
          {state.conflict && <a className="dashboard-message-link" href={buyerProfilePath}>Reload profile</a>}
          {!pending && !state.error && state.profile && <p role="status">Profile saved.</p>}
        </div>
      </form>
    </section>
  );
}
