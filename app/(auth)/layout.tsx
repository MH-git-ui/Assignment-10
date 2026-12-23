import Image from "next/image";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { getAccount } from "../../lib/auth-server";
import { dashboardHref } from "../../lib/roles";
import "./auth.css";

export default async function AuthLayout({ children }: { children: ReactNode }) {
  const session = await getAccount((await headers()).get("cookie"));
  if (session.status === "signed-in") redirect(dashboardHref(session.user.role));
  if (session.status === "forbidden") redirect("/unauthorized");

  return (
    <section className="auth-shell frame" aria-label="PixelMart account access">
      <div className="auth-art" aria-hidden="true">
        <Image src="/marketplace-hero.webp" alt="" fill unoptimized />
      </div>
      <div className="auth-panel">{children}</div>
    </section>
  );
}
