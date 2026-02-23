import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { XCircle, Home, RefreshCw, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { Footer } from "@/components/Footer";
import { getOrderByNumber } from "@/lib/api";
import { toast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function OrderFailed() {
  const navigate = useNavigate();
  const { t, formatCurrency } = useLanguage();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState<any>(null);
  const [orderNumber, setOrderNumber] = useState<string>("N/A");
  const [failureReason, setFailureReason] = useState<string>("");
  const [showCancelDialog, setShowCancelDialog] = useState(false);

  useEffect(() => {
    const orderParam = searchParams.get("order");
    const statusParam = searchParams.get("status");

    if (orderParam) {
      setOrderNumber(orderParam);
      fetchOrderDetails(orderParam);
    }

    if (statusParam) {
      const reasonMap: Record<string, string> = {
        cancel: "Pembayaran dibatalkan",
        expire: "Pembayaran kedaluwarsa",
        deny: "Pembayaran ditolak",
        failed: "Pembayaran gagal",
        cancelled: "Pesanan dibatalkan",
      };
      setFailureReason(reasonMap[statusParam] || "Pembayaran gagal");
    } else {
      setFailureReason("Pembayaran gagal");
    }
  }, [searchParams]);

  const fetchOrderDetails = async (orderNumber: string) => {
    try {
      setLoading(true);
      const orderData = await getOrderByNumber(orderNumber);
      setOrder(orderData);

      if (orderData?.payment?.midtrans_transaction_status) {
        const status = orderData.payment.midtrans_transaction_status;
        const reasonMap: Record<string, string> = {
          cancel: "Pembayaran dibatalkan",
          expire: "Pembayaran kedaluwarsa",
          deny: "Pembayaran ditolak",
          failed: "Pembayaran gagal",
        };
        if (reasonMap[status]) {
          setFailureReason(reasonMap[status]);
        }
      } else if (orderData?.status === "cancelled") {
        setFailureReason("Pesanan dibatalkan");
      }
    } catch (error: any) {
      console.error("Failed to fetch order:", error);
      toast({
        title: "Error",
        description: "Gagal memuat detail pesanan",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCancelOrderClick = () => {
    if (!order?.id) {
      toast({
        title: "Error",
        description: "Order ID tidak ditemukan",
        variant: "destructive",
      });
      return;
    }
    setShowCancelDialog(true);
  };

  const handleCancelOrder = async () => {
    if (!order?.id) {
      return;
    }

    setShowCancelDialog(false);

    try {
      const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000";
      const response = await fetch(
        `${API_BASE}/api/orders/public/${order.id}/cancel`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            reason: "Dibatalkan oleh customer",
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Gagal membatalkan pesanan");
      }

      toast({
        title: "Berhasil",
        description: "Pesanan berhasil dibatalkan",
      });

      await fetchOrderDetails(orderNumber);
    } catch (error: any) {
      console.error("Failed to cancel order:", error);
      toast({
        title: "Error",
        description: error.message || "Gagal membatalkan pesanan",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
        <div className="text-center space-y-4">
          <Loader2 className="h-12 w-12 mx-auto text-muted-foreground animate-spin" />
          <p className="text-muted-foreground">Memuat detail pesanan...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="container max-w-lg mx-auto px-4 py-4">
          <h1 className="text-xl font-bold text-center">Pembayaran Gagal</h1>
        </div>
      </header>

      <main className="flex-1 container max-w-lg mx-auto px-4 py-8">
        <div className="bg-card rounded-2xl p-6 border border-border text-center space-y-6">
          {/* Failure Icon */}
          <div className="flex justify-center">
            <div className="h-20 w-20 rounded-full bg-destructive/10 flex items-center justify-center">
              <XCircle className="h-12 w-12 text-destructive" />
            </div>
          </div>

          {/* Title */}
          <div>
            <h2 className="text-2xl font-bold text-destructive mb-2">
              {failureReason}
            </h2>
            <p className="text-muted-foreground">
              Pesanan Anda tidak dapat diproses
            </p>
          </div>

          {/* Order Details */}
          <div className="bg-background/50 rounded-xl p-4 space-y-3 text-left">
            <div>
              <p className="text-sm text-muted-foreground mb-1">
                {t("orderNumber")}
              </p>
              <p className="text-lg font-bold text-primary font-mono">
                {orderNumber}
              </p>
            </div>

            {order && (
              <>
                {order.items && order.items.length > 0 && (
                  <div className="pt-3 border-t border-border">
                    <p className="text-sm font-semibold mb-2">
                      Detail Pesanan:
                    </p>
                    <div className="space-y-2">
                      {order.items.map((item: any, index: number) => (
                        <div
                          key={index}
                          className="flex justify-between text-sm"
                        >
                          <span>
                            {item.menu_name} x{item.quantity}
                          </span>
                          <span className="font-medium">
                            {formatCurrency(item.subtotal || 0)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {order.total_amount && (
                  <div className="pt-3 border-t border-border">
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total</span>
                      <span className="text-primary">
                        {formatCurrency(order.total_amount)}
                      </span>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-3 pt-4">
            {order?.status === "pending" && (
              <Button
                size="lg"
                variant="outline"
                onClick={handleCancelOrderClick}
                className="w-full border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
              >
                <XCircle className="h-5 w-5 mr-2" />
                Batalkan Pesanan
              </Button>
            )}
            <Button
              size="lg"
              onClick={() => navigate("/order")}
              className="w-full"
            >
              <Home className="h-5 w-5 mr-2" />
              {t("home")}
            </Button>
          </div>
        </div>
      </main>

      <Footer />

      {/* Cancel Order Confirmation Dialog */}
      <AlertDialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-yellow-500" />
              Konfirmasi Pembatalan
            </AlertDialogTitle>
            <AlertDialogDescription>
              Yakin ingin membatalkan pesanan ini? Tindakan ini tidak dapat
              dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleCancelOrder}
              className="bg-red-600 hover:bg-red-700"
            >
              Ya, Batalkan
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
