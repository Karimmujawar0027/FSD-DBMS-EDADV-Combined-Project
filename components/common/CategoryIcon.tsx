import {
  Building2,
  Construction,
  Droplets,
  Lightbulb,
  Trash2,
  Waves,
  type LucideProps,
} from "lucide-react";
import type { CategorySlug } from "@/types";

const ICON_BY_CATEGORY = {
  roads: Construction,
  garbage: Trash2,
  water: Droplets,
  streetlights: Lightbulb,
  drainage: Waves,
  infrastructure: Building2,
} as const;

export function CategoryIcon({
  category,
  className = "h-5 w-5",
  ...props
}: {
  category: CategorySlug;
} & LucideProps) {
  const IconComponent = ICON_BY_CATEGORY[category];
  return <IconComponent className={className} aria-hidden="true" {...props} />;
}
