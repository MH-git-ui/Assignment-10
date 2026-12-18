import Link from "next/link";

export function DashboardUnavailable({ href }: { href: string }) {
  return (
    <section className="dashboard-message frame" aria-labelledby="dashboard-error-heading">
      <h1 id="dashboard-error-heading">We couldn’t load your dashboard</h1>
      <p>Try again in a moment.</p>
      <a className="dashboard-message-link" href={href}>Try again</a>
      <Link className="dashboard-message-link" href="/">Back to home</Link>
    </section>
  );
}
