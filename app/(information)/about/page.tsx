import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "About PixelMart" };

export default function AboutPage() {
  return (
    <>
      <h1>About PixelMart</h1>
      <p className="information-lead">PixelMart is a marketplace for digital products from independent creators, including website templates, UI kits, design assets, and other downloadable resources.</p>
      <section>
        <h2>Find the right asset for your project</h2>
        <p>Compare product previews, file details, and verified buyer reviews. After payment is verified, your files are available in My Purchases.</p>
        <Link href="/explore">Explore products</Link>
      </section>
      <section>
        <h2>Sell your digital work</h2>
        <p>Apply for a seller account, submit your products for approval, and track your sales and earnings from the seller dashboard.</p>
        <Link href="/become-a-seller">Become a seller</Link>
      </section>
    </>
  );
}
