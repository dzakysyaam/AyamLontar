import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LanguageToggle } from "@/components/LanguageToggle";
import { MenuList } from "@/components/order/MenuList";
import { CartSheet } from "@/components/order/CartSheet";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import heroImage from "@/assets/hero-chicken.jpg";
import { ClipboardList } from "lucide-react";

export default function OrderPage() {
  const navigate = useNavigate();
  const [lastOrder, setLastOrder] = useState<string | null>(null);

  useEffect(() => {
    // Ambil order terakhir dari localStorage
    const order = localStorage.getItem("last_order_number");
    if (order) {
      setLastOrder(order);
    }
  }, []);

  return (
    <div className="min-h-screen bg-background flex flex-col relative">
      {/* Hero Section */}
      <div className="relative h-48 sm:h-64 overflow-hidden">
        <img
          src={heroImage}
          alt="Ayam Goreng Lezat"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-primary-foreground drop-shadow-lg">
            Resto Ayam Loncat
          </h1>
          <p className="text-primary-foreground/90 mt-1 drop-shadow">
            Renyah di luar, juicy di dalam
          </p>
        </div>

        {/* Language Toggle */}
        <div className="absolute top-4 right-4">
          <LanguageToggle />
        </div>
      </div>

      {/* Menu Section */}
      <main className="flex-1 container mx-auto px-4 py-6 max-w-5xl">
        <MenuList />
      </main>

      <Footer />

      {/* ===== FLOATING BUTTONS ===== */}
      <div className="fixed bottom-24 right-6 z-50 flex flex-col gap-3">
        {/* Pesanan Saya */}
        {lastOrder && (
          <Button
            onClick={() =>
              navigate(`/order/status?order=${lastOrder}`)
            }
            className="h-14 px-6 rounded-full shadow-xl bg-orange-500 hover:bg-orange-600 text-white flex items-center gap-2"
          >
            <ClipboardList className="h-5 w-5" />
            Pesanan Saya
          </Button>
        )}
      </div>

      {/* Floating Cart */}
      <CartSheet />
    </div>
  );
}
