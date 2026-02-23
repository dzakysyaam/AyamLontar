import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  UtensilsCrossed,
  ShoppingBag,
  CreditCard,
  Banknote,
  QrCode,
  ShoppingCart,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { useLanguage } from "@/contexts/LanguageContext";
import { useCart } from "@/contexts/CartContext";
import { Footer } from "@/components/Footer";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { submitOrder, initializePayment } from "@/lib/api";

function Checkout() {
  const navigate = useNavigate();
  const { t, formatCurrency } = useLanguage();
  const {
    items,
    tableNumber,
    setTableNumber,
    orderType,
    setOrderType,
    paymentMethod,
    setPaymentMethod,
    subtotal,
    tax,
    total,
    clearCart,
  } = useCart();

  const [isProcessing, setIsProcessing] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);

  useEffect(() => {
    if (items.length === 0 && !isRedirecting) {
      setIsRedirecting(true);
      toast({
        title: "Cart Kosong",
        description: "Silakan tambahkan item ke cart terlebih dahulu",
        variant: "destructive",
      });
      setTimeout(() => {
        navigate("/order");
      }, 1500);
    }
  }, [items.length, navigate, isRedirecting]);

  const handlePlaceOrder = async () => {
    if (!tableNumber && orderType === "dine-in") {
      toast({
        title: "Error",
        description: t("enterTableNumber"),
        variant: "destructive",
      });
      return;
    }

    if (items.length === 0) {
      toast({
        title: "Error",
        description: t("cartEmpty"),
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);

    try {
      const orderData = {
        items: items.map((item) => ({
          menu_item_id: item.id,
          quantity: item.quantity,
          notes: item.notes,
        })),
        notes: "",
        order_type: orderType,
        table_number: orderType === "dine-in" ? tableNumber : null,
        customer_name: "Customer",
        customer_email: "",
        customer_phone: "",
      };

      const order = await submitOrder(orderData);

      localStorage.setItem("last_order_number", order.order_number);
      
      if (paymentMethod === "midtrans") {
        const paymentData = await initializePayment(order.id);

        if (paymentData.redirect_url) {
          window.location.href = paymentData.redirect_url;
        } else {
          throw new Error("Redirect URL tidak tersedia");
        }
      } else {
        toast({
          title: t("orderSuccess"),
          description: `${t("orderNumber")}: ${order.order_number}`,
        });
        clearCart();
        navigate(`/order/success?order=${order.order_number}`);
      }
    } catch (error: any) {
      console.error("Order error:", error);
      toast({
        title: "Error",
        description:
          error.message || "Gagal membuat pesanan. Silakan coba lagi.",
        variant: "destructive",
      });
      setIsProcessing(false);
    }
  };

  if (items.length === 0 || isRedirecting) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
        <div className="text-center space-y-4">
          <ShoppingCart className="h-16 w-16 mx-auto text-muted-foreground" />
          <h2 className="text-xl font-semibold">Cart Kosong</h2>
          <p className="text-muted-foreground">
            Mengarahkan ke halaman menu...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="container max-w-lg mx-auto px-4 py-4 flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-bold">{t("checkout")}</h1>
        </div>
      </header>

      <main className="flex-1 container max-w-lg mx-auto px-4 py-6 space-y-6">
        {/* Table Number / Order Type */}
        <div className="bg-card rounded-2xl p-5 border border-border space-y-4">
          <div className="flex items-center gap-2 text-lg font-semibold">
            <MapPin className="h-5 w-5 text-primary" />
            {t("orderType")}
          </div>

          <RadioGroup
            value={orderType}
            onValueChange={(value) =>
              setOrderType(value as "dine-in" | "takeaway")
            }
            className="grid grid-cols-2 gap-3"
          >
            <Label
              htmlFor="dine-in"
              className={cn(
                "flex flex-col items-center gap-2 p-4 rounded-xl border-2 cursor-pointer transition-all",
                orderType === "dine-in"
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/50"
              )}
            >
              <RadioGroupItem
                value="dine-in"
                id="dine-in"
                className="sr-only"
              />
              <UtensilsCrossed className="h-6 w-6" />
              <span className="font-medium">{t("dineIn")}</span>
            </Label>
            <Label
              htmlFor="takeaway"
              className={cn(
                "flex flex-col items-center gap-2 p-4 rounded-xl border-2 cursor-pointer transition-all",
                orderType === "takeaway"
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/50"
              )}
            >
              <RadioGroupItem
                value="takeaway"
                id="takeaway"
                className="sr-only"
              />
              <ShoppingBag className="h-6 w-6" />
              <span className="font-medium">{t("takeaway")}</span>
            </Label>
          </RadioGroup>

          {orderType === "dine-in" && (
            <div className="space-y-2">
              <Label htmlFor="table-number">{t("tableNumber")}</Label>
              <Input
                id="table-number"
                type="number"
                placeholder={t("enterTableNumber")}
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                className="text-center text-lg font-bold"
              />
            </div>
          )}
        </div>

        {/* Payment Method */}
        <div className="bg-card rounded-2xl p-5 border border-border space-y-4">
          <div className="flex items-center gap-2 text-lg font-semibold">
            <CreditCard className="h-5 w-5 text-primary" />
            {t("paymentMethod")}
          </div>

          <RadioGroup
            value={paymentMethod}
            onValueChange={(value) =>
              setPaymentMethod(value as "cash" | "midtrans")
            }
            className="grid grid-cols-2 gap-3"
          >
            <Label
              htmlFor="cash"
              className={cn(
                "flex flex-col items-center gap-2 p-4 rounded-xl border-2 cursor-pointer transition-all",
                paymentMethod === "cash"
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/50"
              )}
            >
              <RadioGroupItem value="cash" id="cash" className="sr-only" />
              <Banknote className="h-6 w-6" />
              <span className="font-medium">{t("cash")}</span>
            </Label>
            <Label
              htmlFor="midtrans"
              className={cn(
                "flex flex-col items-center gap-2 p-4 rounded-xl border-2 cursor-pointer transition-all",
                paymentMethod === "midtrans"
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/50"
              )}
            >
              <RadioGroupItem
                value="midtrans"
                id="midtrans"
                className="sr-only"
              />
              <QrCode className="h-6 w-6" />
              <span className="font-medium">QRIS</span>
            </Label>
          </RadioGroup>
        </div>

        {/* Order Summary */}
        <div className="bg-card rounded-2xl p-5 border border-border space-y-4">
          <h3 className="text-lg font-semibold">{t("orderNumber")}</h3>

          <div className="space-y-2">
            {items.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span>
                  {item.name} x {item.quantity}
                </span>
                <span className="font-medium">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <Separator />

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{t("subtotal")}</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{t("tax")} (10%)</span>
              <span>{formatCurrency(tax)}</span>
            </div>
          </div>

          <Separator />

          <div className="flex justify-between text-xl font-bold">
            <span>{t("total")}</span>
            <span className="text-primary">{formatCurrency(total)}</span>
          </div>
        </div>
      </main>

      {/* Bottom CTA */}
      <div className="container max-w-lg mx-auto mb-5">
        <Button
          size="xl"
          className="w-full"
          onClick={handlePlaceOrder}
          disabled={isProcessing}
        >
          {isProcessing ? t("loading") : t("placeOrder")}
        </Button>
      </div>
      <Footer />
    </div>
  );
}

export default function CheckoutPage() {
  return <Checkout />;
}

