import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { CartProvider } from "@/contexts/CartContext";
import Index from "./pages/Index";
import OrderPage from "./pages/order/OrderPage";
import Checkout from "./pages/order/Checkout";
import OrderSuccess from "./pages/order/OrderSuccess";
import OrderFailed from "./pages/order/OrderFailed";
import POSLogin from "./pages/pos/POSLogin";
import POSDashboard from "./pages/pos/POSDashboard";
import ReportPage from "./pages/pos/ReportPage";
import NotFound from "./pages/NotFound";
import OrderStatus from "./pages/order/OrderStatus";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <LanguageProvider>
        <CartProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              
              {/* Customer Order Routes */}
              <Route path="/order" element={<OrderPage />} />
              <Route path="/order/checkout" element={<Checkout />} />
              <Route path="/order/success" element={<OrderSuccess />} />
              <Route path="/order/failed" element={<OrderFailed />} />
              <Route path="/order/status" element={<OrderStatus />} />
              
              {/* POS Routes */}
              <Route path="/pos" element={<POSLogin />} />
              <Route path="/pos/dashboard" element={<POSDashboard />} />
              <Route path="/pos/reports" element={<ReportPage />} />
              
              {/* Catch-all */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </CartProvider>
      </LanguageProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
