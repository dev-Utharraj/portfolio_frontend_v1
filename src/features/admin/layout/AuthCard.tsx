import type { ReactNode } from "react";
import { TilePattern } from "@/components/brand/Tile";

export function AuthCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      <div className="h-32 overflow-hidden lg:h-auto">
        <TilePattern seed="portfolio-admin" columns={6} rows={8} />
      </div>
      <div className="flex items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-sm">
          <h1 className="mb-8 text-4xl font-extrabold">{title}</h1>
          {children}
        </div>
      </div>
    </main>
  );
}
