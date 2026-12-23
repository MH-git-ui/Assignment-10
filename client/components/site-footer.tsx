"use client";

import { Github } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) return null;

  return (
    <footer className="site-footer">
      <div className="site-footer-inner frame">
        <div className="site-footer-brand">
          <Link className="brand" href="/">
            <span className="brand-icon" aria-hidden="true"><span /><span /><span /><span /></span>
            PixelMart
          </Link>
          <p>Digital assets from independent creators.</p>
        </div>
        <nav aria-label="Marketplace links">
          <h2>Marketplace</h2>
          <Link href="/explore">Explore products</Link>
          <Link href="/become-a-seller">Become a seller</Link>
          <Link href="/about">About PixelMart</Link>
        </nav>
        <nav aria-label="Help and policies">
          <h2>Help and policies</h2>
          <Link href="/contact">Contact</Link>
          <a href="https://github.com/MH-git-ui/Assignment-10/issues">Report an issue</a>
          <Link href="/privacy">Privacy Policy</Link>
          <Link href="/terms">Terms &amp; Conditions</Link>
        </nav>
        <div className="site-footer-project">
          <h2>Project</h2>
          <a href="https://github.com/MH-git-ui/Assignment-10">
            <Github size={17} aria-hidden="true" /> PixelMart on GitHub
          </a>
        </div>
        <small>© {new Date().getUTCFullYear()} PixelMart</small>
      </div>
    </footer>
  );
}
