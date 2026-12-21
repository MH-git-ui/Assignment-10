import { LoaderCircle } from "lucide-react";
import { RouteState } from "../../components/route-state";

export default function ExploreLoading() {
  return <RouteState title="Loading products…" icon={<LoaderCircle size={28} />} loading />;
}
