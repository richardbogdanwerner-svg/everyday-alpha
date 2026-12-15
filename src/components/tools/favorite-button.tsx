"use client";

import * as React from "react";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useWorkspace } from "@/features/workspace/store";
import { cn } from "@/lib/utils";

export function FavoriteButton({ slug, name }: { slug: string; name: string }) {
  const { isFavorite, toggleFavorite, ready } = useWorkspace();
  const favorite = ready && isFavorite(slug);

  return (
    <Button
      variant={favorite ? "default" : "outline"}
      size="sm"
      onClick={() => toggleFavorite(slug)}
      aria-pressed={favorite}
      aria-label={favorite ? `Remove ${name} from favorites` : `Add ${name} to favorites`}
      title={favorite ? "Remove from favorites" : "Add to favorites"}
    >
      <Star aria-hidden="true" className={cn(favorite && "fill-current")} />
      <span>{favorite ? "Favorited" : "Favorite"}</span>
    </Button>
  );
}
