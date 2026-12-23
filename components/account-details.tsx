import type { Account } from "../lib/auth-server";
import { roleLabels } from "../lib/roles";
import { ProductImage } from "./product-image";

export function AccountAvatar({ user }: { user: Account }) {
  return (
    <div className="account-avatar">
      <ProductImage src={user.image ?? undefined} alt="" loading="eager" />
    </div>
  );
}

export function AccountDetails({ user }: { user: Account }) {
  return (
    <dl>
      <div><dt>Name</dt><dd>{user.name}</dd></div>
      <div><dt>Email</dt><dd>{user.email}</dd></div>
      <div><dt>Role</dt><dd>{roleLabels[user.role]}</dd></div>
    </dl>
  );
}
