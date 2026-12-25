"use client";

import { ToolPage } from "@/components/plans/ToolPage";
import type { ToolId, ToolView } from "@/lib/gold-tools";

/** One tool: this site prices US stores only. */
export function ToolSwitch({ id, markets }: { id: ToolId; markets: Partial<Record<string, { preview: ToolView; through: string }>> }) {
  const us = markets.US;
  return <ToolPage id={id} market="US" marketLabel="United States" region="US" preview={us?.preview ?? null} through={us?.through ?? null} />;
}
