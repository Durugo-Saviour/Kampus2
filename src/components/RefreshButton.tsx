"use client";
import { RefreshCwIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

type RefreshButtonProps = {
  isLoading: boolean;
  onRefresh: () => void;
};

export default function RefreshButton({
  isLoading,
  onRefresh,
}: RefreshButtonProps) {
  return (
    <Button
      variant="ghost"
      className="flex items-center gap-2"
      onClick={onRefresh}
      title="Refresh posts"
      disabled={isLoading}
    >
      <RefreshCwIcon className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
      {isLoading ? "Refreshing..." : "Refresh Posts"}
    </Button>
  );
}
