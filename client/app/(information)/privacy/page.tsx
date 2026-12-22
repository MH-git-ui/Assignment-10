import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <>
      <h1>Privacy Policy</h1>
      <p className="information-lead">This page describes what PixelMart uses to operate the marketplace.</p>
      <section>
        <h2>Accounts and marketplace activity</h2>
        <p>PixelMart stores account and profile information, seller applications, orders, reviews, and download activity. We use a session cookie to keep you signed in and associate activity with the correct account.</p>
        <p>Approved product listings and public seller profiles are visible to visitors. Verified reviews display the reviewer name, rating, and comment. Private order details and purchased files require the appropriate account access.</p>
      </section>
      <section>
        <h2>Payments and recommendations</h2>
        <p>Stripe hosts checkout and processes payment details. PixelMart stores payment references and verification status for orders. This assignment deployment uses Stripe sandbox mode.</p>
        <p>The AI recommendations feature sends your query and relevant catalog information to Google Gemini to find matching products. Keep personal details out of recommendation queries.</p>
      </section>
      <section>
        <h2>Your profile and questions</h2>
        <p>You can change permitted account information from your profile. See the contact page for help finding your account or order information.</p>
        <Link href="/contact">Contact PixelMart</Link>
      </section>
    </>
  );
}
