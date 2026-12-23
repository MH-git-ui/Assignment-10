import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <>
      <h1>Contact PixelMart</h1>
      <p className="information-lead">Find help with an order, a seller application, or a problem with the site.</p>
      <section>
        <h2>Orders and downloads</h2>
        <p>Open your order in My Purchases to check its payment status and download the files available to your account.</p>
        <Link href="/dashboard/buyer/purchases">Go to My Purchases</Link>
      </section>
      <section>
        <h2>Seller applications</h2>
        <p>Sign in to see your application status or the reason it needs changes.</p>
        <Link href="/become-a-seller">Check your application</Link>
      </section>
      <section>
        <h2>Report a site issue</h2>
        <p>Use the public GitHub issue tracker for broken pages or reproducible problems. Leave out passwords, payment information, and private order details.</p>
        <a href="https://github.com/MH-git-ui/Assignment-10/issues">PixelMart issue tracker</a>
      </section>
    </>
  );
}
