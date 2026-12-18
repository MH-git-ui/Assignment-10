import Image from "next/image";
import type { ReactNode } from "react";
import "./auth.css";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <section className="auth-shell frame" aria-label="PixelMart account access">
      <div className="auth-art" aria-hidden="true">
        <Image src="/marketplace-hero.webp" alt="" fill unoptimized />
      </div>
      <div className="auth-panel">{children}</div>
    </section>
  );
}
