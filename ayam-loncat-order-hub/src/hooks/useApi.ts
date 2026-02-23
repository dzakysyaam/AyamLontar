import { useQuery } from "@tanstack/react-query";
import {
  fetchMenuItems,
  fetchCategories,
  fetchPublicPromotions,
} from "@/lib/api";
import type { MenuItem, Category } from "@/lib/api";
import { SmartTranslator } from "@/lib/smartTranslator";

/* ================= MENU ================= */
export function useMenuItems() {
  return useQuery({
    queryKey: ["menuItems"],
    queryFn: fetchMenuItems,
    staleTime: 1000 * 60 * 5,
    retry: 2,
  });
}

/* ================= CATEGORY ================= */
export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
    staleTime: 1000 * 60 * 10,
    retry: 2,
  });
}

/* ================= PROMOTIONS (PUBLIC) ================= */
export function usePromotionsPublic() {
  return useQuery({
    queryKey: ["promotionsPublic"],
    queryFn: fetchPublicPromotions,
    staleTime: 1000 * 60, // 1 menit
    retry: 1,
  });
}

/* ================= TRANSLATION ================= */
function translateMenuItem(
  item: MenuItem,
  language: "id" | "en"
): MenuItem {
  if (language === "id") return item;

  return {
    ...item,
    name: SmartTranslator.translate(item.name, language),
    description: SmartTranslator.translateDescription(
      item.description || "",
      language
    ),
  };
}

/* ================= MENU TRANSFORM ================= */
export function transformMenuItems(
  items: MenuItem[],
  language: "id" | "en" = "id"
): MenuItem[] {
  return items
    .filter((item) => item.is_active)
    .map((item) => ({
      ...translateMenuItem(item, language),
      id: String(item.id),
    }));
}

/* ================= CATEGORY TRANSFORM ================= */
function translateCategoryName(t: string, lang: "id" | "en") {
  return lang === "id" ? t : SmartTranslator.translate(t, lang);
}

function getCategoryIcon(name: string) {
  const n = name.toLowerCase();
  if (n.includes("minum")) return "🥤";
  if (n.includes("cemal") || n.includes("snack")) return "🍟";
  if (n.includes("dessert")) return "🍨";
  return "🍽️";
}

export function transformCategories(
  categories: Category[],
  language: "id" | "en" = "id"
) {
  return [
    { id: "all", name: "Semua", nameEn: "All", icon: "🍽️" },
    ...categories.map((c) => ({
      id: String(c.id),
      name: c.name,
      nameEn: translateCategoryName(c.name, language),
      icon: getCategoryIcon(c.name),
    })),
  ];
}
