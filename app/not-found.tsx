import { SearchX } from "lucide-react";
import Link from "next/link";
import { RouteState } from "../components/route-state";

export default function NotFound() {
  return (
    <RouteState title="Page not found" description="Check the address or head back to the PixelMart catalog." icon={<SearchX size={30} />}>
      <Link className="route-state-button" href="/explore">Explore products</Link>
      <Link className="route-state-link" href="/">Back to home</Link>
    </RouteState>
  );
}
