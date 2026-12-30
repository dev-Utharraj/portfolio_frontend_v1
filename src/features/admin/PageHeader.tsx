import type { ReactNode } from "react";
import { AreaBadge } from "@/components/brand/AreaBadge";
import type { AreaName } from "@/lib/areas";

export function PageHeader({
  area,
  title,
  description,
  actions,
}: {
  area: AreaName;
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-4">
      <AreaBadge area={area} size="lg" />
      <div className="mr-auto min-w-0">
        <h1 className="text-3xl leading-tight font-bold">{title}</h1>
        {description && <p className="text-muted">{description}</p>}
      </div>
      {actions}
    </header>
  );
}
