import type { ReactNode } from "react";
import "./route-state.css";

export function RouteState({ title, description, icon, loading, children }: {
  title: string;
  description?: string;
  icon: ReactNode;
  loading?: boolean;
  children?: ReactNode;
}) {
  return (
    <section className="route-state frame" aria-labelledby="route-state-title">
      <div className="route-state-panel">
        <span className={loading ? "route-state-icon route-state-icon-loading" : "route-state-icon"} aria-hidden="true">{icon}</span>
        <div role={loading ? "status" : undefined}>
          <h1 id="route-state-title">{title}</h1>
          {description && <p>{description}</p>}
        </div>
        {children && <div className="route-state-actions">{children}</div>}
      </div>
    </section>
  );
}
