import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Terms & Conditions" };

export default function TermsPage() {
  return (
    <>
      <h1>Terms &amp; Conditions</h1>
      <p className="information-lead">These marketplace rules apply when you browse, list, purchase, or review a product on PixelMart.</p>
      <section>
        <h2>Listings and accounts</h2>
        <p>Use accurate account information and keep access to your account private. Sellers should list only files they own or have permission to distribute and accurately describe what buyers will receive. Listings require admin approval before publication.</p>
      </section>
      <section>
        <h2>Purchases and use of files</h2>
        <p>Check the product description, file format, and any seller licensing terms before checkout. Downloads become available to the buyer account after payment is verified. The assignment deployment accepts Stripe sandbox payments for testing.</p>
      </section>
      <section>
        <h2>Reviews and moderation</h2>
        <p>Review products you have purchased and keep your feedback relevant to the product. PixelMart can remove reviews that violate marketplace rules and block accounts that misuse the service.</p>
        <Link href="/contact">Get help with PixelMart</Link>
      </section>
    </>
  );
}
