import {
  Plus,
  Minus,
  AlertTriangle,
  Flame,
  Sparkles,
  Star,
  ImageOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/contexts/LanguageContext";
import { useCart } from "@/contexts/CartContext";
import { cn } from "@/lib/utils";
import { useState } from "react";
import type { MenuItem } from "@/lib/api";

interface MenuCardProps {
  item: MenuItem & {
    original_price?: number;
    discount?: number;
  };
}

export function MenuCard({ item }: MenuCardProps) {
  const { t, formatCurrency, language } = useLanguage();
  const { items, addItem, updateQuantity } = useCart();
  const [imageError, setImageError] = useState(false);

  const cartItem = items.find((i) => i.id === item.id);
  const quantity = cartItem?.quantity || 0;
  const isOutOfStock = item.stock === 0;

  const imageUrl = (item as any).image_url || (item as any).image;
  const fullImageUrl =
    imageUrl && !imageUrl.startsWith("http")
      ? `http://localhost:5000${imageUrl}`
      : imageUrl || "/placeholder.svg";

  const handleAdd = () => {
    if (!isOutOfStock) {
      addItem({
        id: String(item.id),
        name: String(item.name),
        price: Number(item.price), // HARGA SUDAH PROMO
        image: String(fullImageUrl),
      });
    }
  };

  const handleIncrease = () => {
    if (quantity < Number(item.stock)) {
      updateQuantity(String(item.id), quantity + 1);
    }
  };

  const handleDecrease = () => {
    updateQuantity(String(item.id), quantity - 1);
  };

  return (
    <div
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl bg-card border border-border shadow-sm transition-all duration-300",
        "hover:shadow-lg hover:-translate-y-1",
        isOutOfStock && "opacity-60"
      )}
    >
      {/* IMAGE */}
      <div className="relative aspect-square overflow-hidden bg-muted">
        {!imageError ? (
          <img
            src={fullImageUrl}
            alt={item.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center bg-muted">
            <ImageOff className="h-12 w-12 text-muted-foreground/50" />
          </div>
        )}

        {/* DISCOUNT BADGE */}
        {item.discount && (
          <div className="absolute top-2 right-2">
            <Badge variant="destructive" className="font-bold">
              -{item.discount}%
            </Badge>
          </div>
        )}

        {/* OUT OF STOCK */}
        {isOutOfStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm">
            <Badge variant="destructive">
              <AlertTriangle className="h-4 w-4 mr-1" />
              {t("outOfStock")}
            </Badge>
          </div>
        )}
      </div>

      {/* CONTENT */}
      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-semibold mb-1">{item.name}</h3>
        <p className="text-sm text-muted-foreground line-clamp-2 mb-3 flex-1">
          {item.description}
        </p>

        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-col">
            {item.original_price && (
              <span className="text-sm line-through text-muted-foreground">
                {formatCurrency(item.original_price)}
              </span>
            )}
            <span className="text-lg font-bold text-primary">
              {formatCurrency(item.price)}
            </span>
          </div>

          {quantity === 0 ? (
            <Button
              size="sm"
              onClick={handleAdd}
              disabled={isOutOfStock}
              className="gap-1"
            >
              <Plus className="h-4 w-4" />
              {t("addToCart")}
            </Button>
          ) : (
            <div className="flex items-center gap-2 bg-secondary rounded-lg p-1">
              <Button
                size="icon-sm"
                variant="ghost"
                onClick={handleDecrease}
              >
                <Minus className="h-4 w-4" />
              </Button>
              <span className="w-6 text-center font-semibold">{quantity}</span>
              <Button
                size="icon-sm"
                variant="ghost"
                onClick={handleIncrease}
                disabled={quantity >= Number(item.stock)}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
