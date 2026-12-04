import React from "react";
import { CardSkeleton, TableSkeleton } from "../components/common/Skeleton";

export default function AppLoading() {
  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      <div className="space-y-2">
        <div className="h-3 w-28 rounded bg-theme-secondary/60 animate-pulse" />
        <div className="h-7 w-72 rounded-lg bg-theme-secondary/70 animate-pulse" />
        <div className="h-4 w-96 max-w-full rounded bg-theme-secondary/50 animate-pulse" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
      <TableSkeleton rows={4} />
    </div>
  );
}
