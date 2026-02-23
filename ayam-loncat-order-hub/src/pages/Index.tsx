import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { UtensilsCrossed, MonitorSmartphone, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Footer } from "@/components/Footer";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { LanguageToggle } from "@/components/LanguageToggle";
import heroImage from "@/assets/hero-chicken.jpg";

export default function Index() {
  const navigate = useNavigate();
  const [tableNumber, setTableNumber] = useState("");

  const handleStartOrder = () => {
    if (tableNumber) {
      navigate(`/order?table=${tableNumber}`);
    } else {
      navigate("/order");
    }
  };

  return (
    <LanguageProvider>
      <div className="min-h-screen bg-background flex flex-col">
        {/* Hero Section */}
        <div className="relative h-[50vh] min-h-[400px] overflow-hidden">
          <img
            src={heroImage}
            alt="Ayam Goreng Lezat"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />

          {/* Header */}
          <div className="absolute top-0 inset-x-0 p-4 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center">
                <UtensilsCrossed className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="font-display font-bold text-lg text-primary-foreground drop-shadow-lg">
                Ayam Loncat
              </span>
            </div>
            <LanguageToggle />
          </div>

          {/* Hero Content */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-display font-bold text-primary-foreground drop-shadow-xl mb-3">
              Resto Ayam Loncat
            </h1>
            <p className="text-lg sm:text-xl text-primary-foreground/90 drop-shadow-lg max-w-md">
              Ayam goreng renyah dengan bumbu rahasia khas Indonesia
            </p>
          </div>
        </div>

        {/* Main Content */}
        <main className="flex-1 -mt-16 relative z-10">
          <div className="container max-w-md mx-auto px-4">
            {/* Order Card */}
            <div className="bg-card rounded-3xl shadow-xl border border-border p-6 space-y-6">
              <div className="text-center">
                <h2 className="text-2xl font-bold">Mulai Pesan</h2>
              </div>

              <Button
                size="xl"
                className="w-full gap-2"
                variant="hero"
                onClick={handleStartOrder}
              >
                <UtensilsCrossed className="h-5 w-5" />
                Pesan Sekarang
                <ChevronRight className="h-5 w-5" />
              </Button>
            </div>


            {/* POS Access */}
            <div className="mt-8 text-center">
              <Button
                variant="outline"
                onClick={() =>
                  (window.location.href = "http://localhost:5000/auth")
                }
                className="gap-2"
              >
                <MonitorSmartphone className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </main>

        <div className="py-12">
          <Footer />
        </div>
      </div>
    </LanguageProvider>
  );
}
