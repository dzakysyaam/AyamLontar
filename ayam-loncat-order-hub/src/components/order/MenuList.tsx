import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { MenuCard } from "./MenuCard";
import { cn } from "@/lib/utils";
import {
  useMenuItems,
  useCategories,
  usePromotionsPublic,
  transformMenuItems,
  transformCategories,
} from "@/hooks/useApi";

export function MenuList() {
  const { language } = useLanguage();
  const [activeCategory, setActiveCategory] = useState("all");

  const { data: menuItems = [] } = useMenuItems();
  const { data: categoriesData = [] } = useCategories();
  const { data: promotions = [] } = usePromotionsPublic();

  // ===== APPLY PROMO KE MENU =====
  const processedItems = transformMenuItems(menuItems, language).map(
    (item: any) => {
      const promo = promotions.find(
        (p: any) => String(p.menu_id) === String(item.id)
      );

      if (!promo) return item;

      let finalPrice = item.price;

      if (promo.discount_type === "percentage") {
        finalPrice -= (item.price * promo.discount_value) / 100;
      } else if (promo.discount_type === "fixed") {
        finalPrice -= promo.discount_value;
      }

      return {
        ...item,
        original_price: item.price,
        price: Math.max(finalPrice, 0),
        discount:
          promo.discount_type === "percentage"
            ? promo.discount_value
            : undefined,
      };
    }
  );

  const categories = transformCategories(categoriesData, language);

  const filteredItems =
    activeCategory === "all"
      ? processedItems
      : processedItems.filter(
          (i: any) => String(i.category_id) === activeCategory
        );

  return (
    <div className="space-y-6">
      {/* CATEGORY */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {categories.map((cat: any) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={cn(
              "px-4 py-2 rounded-full text-sm font-medium",
              activeCategory === cat.id
                ? "bg-primary text-primary-foreground"
                : "bg-secondary"
            )}
          >
            {language === "id" ? cat.name : cat.nameEn}
          </button>
        ))}
      </div>

      {/* MENU */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredItems.map((item: any) => (
          <MenuCard key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
}
