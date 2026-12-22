import type { ReactNode } from "react";
import "./information.css";

export default function InformationLayout({ children }: { children: ReactNode }) {
  return <article className="information-page frame">{children}</article>;
}
