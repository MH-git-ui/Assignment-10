"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Home" },
  { href: "/explore", label: "Explore products" },
];

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="site-header">
      <div className="site-header-inner frame">
        <Link className="brand" href="/">
          <span className="brand-icon" aria-hidden="true">
            <span /><span /><span /><span />
          </span>
          PixelMart
        </Link>
        <nav aria-label="Main navigation" className="site-nav">
          {links.map(({ href, label }) => (
            <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
