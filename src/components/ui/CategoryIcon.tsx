import { Coffee, Flag, Gift, HardHat, IdCard, Layers, Shirt, type LucideProps } from "lucide-react";
import type { CategoryIcon as IconKey } from "@/data/products";

const map = {
  lanyard: IdCard,
  mug: Coffee,
  fabric: Layers,
  flag: Flag,
  shirt: Shirt,
  hat: HardHat,
  gift: Gift,
} satisfies Record<IconKey, React.ComponentType<LucideProps>>;

export function CategoryIcon({ icon, ...props }: { icon: IconKey } & LucideProps) {
  const Icon = map[icon];
  return <Icon aria-hidden {...props} />;
}
