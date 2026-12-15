import type { Metadata } from "next";
import { NotesTool } from "@/components/tools/productivity-tools";

export const metadata: Metadata = { title: "Notes" };

export default function DashboardNotesPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Notes</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Notes save to your browser workspace as you type. Export them from Settings.
        </p>
      </div>
      <NotesTool />
    </div>
  );
}
