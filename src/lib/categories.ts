export type Category =
  | "carpentry" | "blacksmithing" | "embroidery"
  | "heritage" | "pottery" | "jewelry";

export const CATEGORIES: { value: Category; label: string; emoji: string }[] = [
  { value: "carpentry", label: "نجارة", emoji: "🪵" },
  { value: "blacksmithing", label: "حدادة", emoji: "⚒️" },
  { value: "embroidery", label: "تطريز", emoji: "🧵" },
  { value: "heritage", label: "حرف تراثية", emoji: "🏺" },
  { value: "pottery", label: "فخار", emoji: "🫖" },
  { value: "jewelry", label: "حلي وفضيات", emoji: "💎" },
];

export const CATEGORY_LABEL: Record<Category, string> = Object.fromEntries(
  CATEGORIES.map((c) => [c.value, c.label]),
) as Record<Category, string>;
