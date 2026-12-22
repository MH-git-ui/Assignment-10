"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { authClient } from "../lib/auth-client";
import { SignOutButton } from "./sign-out-button";
import { Button } from "./ui/button";

const links = [
  { href: "/", label: "Home" },
  { href: "/explore", label: "Explore products" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { data: session } = authClient.useSession();
  const inDashboard = pathname === "/dashboard" || pathname.startsWith("/dashboard/");
  const admin = session?.user && "role" in session.user && session.user.role === "admin";
  const buyer = session?.user && "role" in session.user && session.user.role === "buyer";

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
          {!admin && <Link href="/become-a-seller" aria-current={pathname === "/become-a-seller" ? "page" : undefined}>Become a seller</Link>}
          {buyer && <Link href="/cart" aria-current={pathname === "/cart" ? "page" : undefined}>Cart</Link>}
          {!inDashboard && <div className="site-account">
            {session?.user ? (
              <>
                <Link href="/dashboard">Dashboard</Link>
                <SignOutButton />
              </>
            ) : (
              <>
                <Link href="/login" aria-current={pathname === "/login" ? "page" : undefined}>Log in</Link>
                <Button asChild unstyled>
                  <Link className="site-register" href="/register" aria-current={pathname === "/register" ? "page" : undefined}>Register</Link>
                </Button>
              </>
            )}
          </div>}
        </nav>
      </div>
    </header>
  );
}
