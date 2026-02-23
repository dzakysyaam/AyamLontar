import { ShoppingCart, Minus, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
  SheetDescription,
} from "@/components/ui/sheet";
import { useLanguage } from "@/contexts/LanguageContext";
import { useCart } from "@/contexts/CartContext";
import { Separator } from "@/components/ui/separator";
import { useNavigate } from "react-router-dom";

export function CartSheet() {
  const { t, formatCurrency } = useLanguage();
  const {
    items,
    totalItems,
    subtotal,
    tax,
    total,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const navigate = useNavigate();

  const handleCheckout = () => {
    navigate("/order/checkout");
  };

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          size="lg"
          className="fixed bottom-6 right-6 z-50 h-14 gap-2 rounded-full shadow-xl hover:shadow-glow"
        >
          <ShoppingCart className="h-5 w-5" />
          <span className="font-bold">{t("cart")}</span>
          {totalItems > 0 && (
            <span className="flex items-center justify-center h-6 min-w-6 px-1.5 rounded-full bg-primary-foreground text-primary text-sm font-bold">
              {totalItems}
            </span>
          )}
        </Button>
      </SheetTrigger>

      <SheetContent className="w-full sm:max-w-md flex flex-col">
        <SheetHeader className="border-b border-border pb-4">
          <SheetTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            {t("cart")} ({totalItems} {t("items")})
          </SheetTitle>

          {/* ✅ INI YANG HILANG SEBELUMNYA */}
          <SheetDescription className="sr-only">
            Keranjang belanja berisi daftar menu yang akan dipesan
          </SheetDescription>

          {items.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearCart}
              className="text-destructive hover:text-destructive mt-2 self-start"
            >
              <Trash2 className="h-4 w-4 mr-1" />
              {t("clearCart")}
            </Button>
          )}
        </SheetHeader>

        {/* EMPTY STATE */}
        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground py-12">
            <ShoppingCart className="h-16 w-16 mb-4 opacity-30" />
            <p className="text-lg font-medium">{t("emptyCart")}</p>
            <p className="text-sm">{t("cartEmpty")}</p>
          </div>
        ) : (
          <>
            {/* ITEMS */}
            <div className="flex-1 overflow-y-auto py-4 space-y-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-3 p-3 bg-secondary/50 rounded-xl"
                >
                  <div className="h-16 w-16 rounded-lg bg-muted overflow-hidden flex-shrink-0">
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-sm line-clamp-1">
                      {item.name}
                    </h4>
                    <p className="text-primary font-semibold text-sm mt-0.5">
                      {formatCurrency(item.price)}
                    </p>

                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-1.5 bg-background rounded-lg p-0.5">
                        <Button
                          size="icon-sm"
                          variant="ghost"
                          onClick={() =>
                            updateQuantity(item.id, item.quantity - 1)
                          }
                          className="h-6 w-6"
                        >
                          <Minus className="h-3 w-3" />
                        </Button>

                        <span className="w-6 text-center text-sm font-medium">
                          {item.quantity}
                        </span>

                        <Button
                          size="icon-sm"
                          variant="ghost"
                          onClick={() =>
                            updateQuantity(item.id, item.quantity + 1)
                          }
                          className="h-6 w-6"
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>

                      <span className="font-semibold text-sm">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>

                  <Button
                    size="icon-sm"
                    variant="ghost"
                    onClick={() => removeItem(item.id)}
                    className="text-muted-foreground hover:text-destructive flex-shrink-0"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>

            {/* SUMMARY */}
            <div className="border-t border-border pt-4 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  {t("subtotal")}
                </span>
                <span>{formatCurrency(subtotal)}</span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  {t("tax")} (10%)
                </span>
                <span>{formatCurrency(tax)}</span>
              </div>

              <Separator />

              <div className="flex justify-between font-bold text-lg">
                <span>{t("total")}</span>
                <span className="text-primary">
                  {formatCurrency(total)}
                </span>
              </div>

              <SheetClose asChild>
                <Button size="lg" className="w-full" onClick={handleCheckout}>
                  {t("continueToCheckout")}
                </Button>
              </SheetClose>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
