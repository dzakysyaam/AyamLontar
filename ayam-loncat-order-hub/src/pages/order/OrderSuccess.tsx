import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  Home,
  Loader2,
  XCircle,
  AlertCircle,
  Clock,
  CreditCard,
  Building2,
  RefreshCw,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { Footer } from "@/components/Footer";
import { getOrderByNumber } from "@/lib/api";
import { toast } from "@/hooks/use-toast";
import { useCart } from "@/contexts/CartContext";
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

export default function OrderSuccess() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { clearCart } = useCart();
  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState<any>(null);
  const [orderNumber, setOrderNumber] = useState<string>("N/A");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const hasStoppedPollingRef = useRef(false);

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const midtransOrderId = searchParams.get("order_id");
    const orderParam = searchParams.get("order");

    const currentOrderNumber = midtransOrderId || orderParam || "N/A";
    setOrderNumber(currentOrderNumber);

    if (midtransOrderId) {
      fetchOrderStatus(midtransOrderId, true);

      startPolling(midtransOrderId);
    } else if (orderParam) {
      fetchOrderStatus(orderParam, true);
      startPolling(orderParam);
    } else {
      setLoading(false);
      toast({
        title: "Error",
        description: "Parameter order tidak ditemukan",
        variant: "destructive",
      });
    }

    return () => {
      stopPolling();
    };
  }, []);

  const startPolling = (orderNumber: string) => {
    pollingIntervalRef.current = setInterval(() => {
      if (!hasStoppedPollingRef.current) {
        fetchOrderStatus(orderNumber, false);
      }
    }, 3000);
  };

  const stopPolling = () => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
  };

  const fetchOrderStatus = async (
    orderNumber: string,
    isInitialLoad: boolean = false
  ) => {
    try {
      if (isInitialLoad) {
        setLoading(true);
      } else {
        setIsRefreshing(true);
      }

      const orderData = await getOrderByNumber(orderNumber);
      setOrder(orderData);

      const paymentStatus =
        orderData?.payment?.status ||
        orderData?.payment?.midtrans_transaction_status ||
        orderData?.status ||
        "unknown";
      const isFailedStatus =
        paymentStatus === "cancel" ||
        paymentStatus === "expire" ||
        paymentStatus === "deny" ||
        paymentStatus === "failed" ||
        orderData?.status === "cancelled";

      const isSuccessStatus =
        orderData?.status === "completed" ||
        paymentStatus === "settlement" ||
        paymentStatus === "capture";

      const isFinalStatus = isSuccessStatus || isFailedStatus;

      if (isFinalStatus && !hasStoppedPollingRef.current) {
        stopPolling();
        hasStoppedPollingRef.current = true;
        console.log("Payment status finalized, stopped polling");

        // Clear cart when payment is successful
        if (isSuccessStatus) {
          clearCart();
          console.log("Cart cleared after successful payment");
        }

        if (isFailedStatus && isInitialLoad) {
          setTimeout(() => {
            navigate(
              `/order/failed?order=${orderNumber}&status=${paymentStatus}`
            );
          }, 1000);
        }
      }
    } catch (error: any) {
      console.error("Failed to fetch order:", error);
      if (isInitialLoad) {
        toast({
          title: "Error",
          description: "Gagal mengambil status pesanan",
          variant: "destructive",
        });
      }
    } finally {
      if (isInitialLoad) {
        setLoading(false);
      } else {
        setIsRefreshing(false);
      }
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

      setTimeout(() => {
        navigate(`/order/failed?order=${orderNumber}&status=cancelled`);
      }, 1000);
    } catch (error: any) {
      console.error("Failed to cancel order:", error);
      toast({
        title: "Error",
        description:
          error.message ||
          "Gagal membatalkan pesanan. Silakan hubungi customer service.",
        variant: "destructive",
      });
    }
  };

  const handleManualRefresh = () => {
    if (orderNumber && orderNumber !== "N/A") {
      fetchOrderStatus(orderNumber, true);

      if (!hasStoppedPollingRef.current && !pollingIntervalRef.current) {
        startPolling(orderNumber);
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <main className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <Loader2 className="h-12 w-12 text-primary animate-spin mb-4" />
          <p className="text-muted-foreground">Memuat status pesanan...</p>
        </main>
        <Footer />
      </div>
    );
  }

  const paymentStatus =
    order?.payment?.status ||
    order?.payment?.midtrans_transaction_status ||
    order?.status ||
    "unknown";
  const midtransStatus = order?.payment?.midtrans_transaction_status;

  const isSuccess =
    order?.status === "completed" ||
    paymentStatus === "settlement" ||
    paymentStatus === "capture" ||
    midtransStatus === "settlement" ||
    midtransStatus === "capture";

  const isPending =
    order?.status === "pending" ||
    paymentStatus === "pending" ||
    midtransStatus === "pending" ||
    midtransStatus === "authorize";

  const isFailed =
    order?.status === "cancelled" ||
    paymentStatus === "cancel" ||
    paymentStatus === "expire" ||
    paymentStatus === "deny" ||
    paymentStatus === "failed" ||
    midtransStatus === "cancel" ||
    midtransStatus === "expire" ||
    midtransStatus === "deny";

  const isError = !order || (!isSuccess && !isPending && !isFailed);

  const getStatusMessage = () => {
    if (isSuccess) {
      return {
        title: "Pembayaran Berhasil!",
        description: "Pesanan Anda sedang diproses. Terima kasih!",
        icon: CheckCircle2,
        iconColor: "text-green-500",
        bgColor: "bg-green-50 dark:bg-green-900/20",
        borderColor: "border-green-200 dark:border-green-800",
      };
    }
    if (isFailed) {
      return {
        title: "Pembayaran Gagal",
        description: getFailedMessage(paymentStatus, midtransStatus),
        icon: XCircle,
        iconColor: "text-red-500",
        bgColor: "bg-red-50 dark:bg-red-900/20",
        borderColor: "border-red-200 dark:border-red-800",
      };
    }
    if (isPending) {
      return {
        title: "Menunggu Pembayaran",
        description: "Silakan selesaikan pembayaran Anda",
        icon: Clock,
        iconColor: "text-yellow-500",
        bgColor: "bg-yellow-50 dark:bg-yellow-900/20",
        borderColor: "border-yellow-200 dark:border-yellow-800",
      };
    }
    return {
      title: "Terjadi Kesalahan",
      description:
        "Tidak dapat memuat status pembayaran. Silakan hubungi customer service.",
      icon: AlertCircle,
      iconColor: "text-orange-500",
      bgColor: "bg-orange-50 dark:bg-orange-900/20",
      borderColor: "border-orange-200 dark:border-orange-800",
    };
  };

  const statusInfo = getStatusMessage();
  const StatusIcon = statusInfo.icon;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <main className="flex-1 flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-md animate-scale-in">
          {}
          <div
            className={`${statusInfo.bgColor} ${statusInfo.borderColor} border-2 rounded-2xl p-8 mb-6 text-center`}
          >
            <div
              className={`w-20 h-20 rounded-full ${statusInfo.bgColor} flex items-center justify-center mb-4 mx-auto`}
            >
              {isPending ? (
                <Loader2
                  className={`h-10 w-10 ${statusInfo.iconColor} animate-spin`}
                />
              ) : (
                <StatusIcon className={`h-10 w-10 ${statusInfo.iconColor}`} />
              )}
            </div>

            <h1
              className={`text-2xl font-bold mb-2 ${statusInfo.iconColor
                .replace("text-", "text-")
                .replace("-500", "-700")}`}
            >
              {statusInfo.title}
            </h1>
            <p className="text-muted-foreground mb-6">
              {statusInfo.description}
            </p>

            {}
            <div className="bg-background/50 rounded-xl p-4 mb-4">
              <p className="text-sm text-muted-foreground mb-1">
                {t("orderNumber")}
              </p>
              <p className="text-xl font-bold text-primary font-mono">
                {order?.order_number || orderNumber}
              </p>

              {}
              {order?.total_amount &&
                (() => {
                  const itemsSubtotal =
                    order?.items?.reduce((sum: number, item: any) => {
                      return (
                        sum + (item.subtotal || item.price * item.quantity || 0)
                      );
                    }, 0) || 0;

                  const taxAmount = Math.round(itemsSubtotal * 0.10);

                  const totalAmount =
                    order?.payment?.amount || itemsSubtotal + taxAmount;

                  return (
                    <div className="mt-3 pt-3 border-t border-border space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Subtotal</span>
                        <span>
                          {new Intl.NumberFormat("id-ID", {
                            style: "currency",
                            currency: "IDR",
                            minimumFractionDigits: 0,
                          }).format(itemsSubtotal)}
                        </span>
                      </div>

                      {}
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">
                          Pajak (10%)
                        </span>
                        <span>
                          {new Intl.NumberFormat("id-ID", {
                            style: "currency",
                            currency: "IDR",
                            minimumFractionDigits: 0,
                          }).format(taxAmount)}
                        </span>
                      </div>

                      <div className="pt-2 border-t border-border">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">
                            Total Pembayaran
                          </span>
                          <p className="text-lg font-semibold">
                            {new Intl.NumberFormat("id-ID", {
                              style: "currency",
                              currency: "IDR",
                              minimumFractionDigits: 0,
                            }).format(totalAmount)}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })()}
            </div>

            {}
            {order?.payment && (
              <div className="bg-background/50 rounded-xl p-4 space-y-3">
                {order.payment.midtrans_payment_type && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      Tipe Pembayaran
                    </span>
                    <span className="font-medium capitalize">
                      {order.payment.midtrans_payment_type}
                    </span>
                  </div>
                )}

                {order.payment.midtrans_transaction_id && (
                  <div className="pt-2 border-t border-border">
                    <p className="text-xs text-muted-foreground mb-1">
                      Transaction ID
                    </p>
                    <p className="text-xs font-bold break-all">
                      {order.payment.midtrans_transaction_id}
                    </p>
                  </div>
                )}

                {order.payment.midtrans_va_number && (
                  <div className="pt-2 border-t border-border space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <Building2 className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">
                        Virtual Account
                      </span>
                    </div>
                    <div className="bg-background rounded-lg p-3">
                      <p className="text-xs text-muted-foreground mb-1">Bank</p>
                      <p className="font-semibold uppercase">
                        {order.payment.midtrans_bank || "N/A"}
                      </p>
                      <p className="text-xs text-muted-foreground mt-2 mb-1">
                        Nomor VA
                      </p>
                      <p className="text-lg font-bold font-mono">
                        {order.payment.midtrans_va_number}
                      </p>
                    </div>
                    {order.payment.midtrans_expiry_time && (
                      <p className="text-xs text-muted-foreground">
                        Berlaku hingga:{" "}
                        {new Date(
                          order.payment.midtrans_expiry_time
                        ).toLocaleString("id-ID")}
                      </p>
                    )}
                  </div>
                )}

                {}
                <div className="pt-2 border-t border-border">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      Status Pembayaran
                    </span>
                    <span
                      className={`text-xs px-3 py-1.5 rounded-full font-semibold ${
                        isSuccess
                          ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                          : isFailed
                          ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                          : isPending
                          ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
                          : "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400"
                      }`}
                    >
                      {getPaymentStatusText(paymentStatus, midtransStatus)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {}
            <div className="mt-6 flex flex-col gap-3">
              {isPending && (
                <>
                  <Button
                    size="lg"
                    variant="outline"
                    onClick={handleManualRefresh}
                    disabled={isRefreshing}
                    className="w-full"
                  >
                    <RefreshCw
                      className={`h-5 w-5 mr-2 ${
                        isRefreshing ? "animate-spin" : ""
                      }`}
                    />
                    {isRefreshing ? "Memperbarui..." : "Refresh Status"}
                  </Button>
                  <Button
                    size="lg"
                    variant="destructive"
                    onClick={handleCancelOrder}
                    className="w-full"
                  >
                    <X className="h-5 w-5 mr-2" />
                    {t("cancel")}
                  </Button>
                </>
              )}
              {isFailed && (
                <>
                  <Button
                    size="lg"
                    variant="outline"
                    onClick={() => navigate("/order/checkout")}
                    className="w-full"
                  >
                    <CreditCard className="h-5 w-5 mr-2" />
                    Coba Lagi
                  </Button>
                  {order?.status === "pending" && (
                    <Button
                      size="lg"
                      variant="destructive"
                      onClick={handleCancelOrderClick}
                      className="w-full"
                    >
                      <X className="h-5 w-5 mr-2" />
                      {t("cancel")}
                    </Button>
                  )}
                </>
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

          {}
          {isPending && (
            <div className="text-center text-sm text-muted-foreground space-y-1">
              <p>
                Status pembayaran akan diperbarui secara otomatis setiap 3
                detik.
              </p>
              <p>
                Jika pembayaran sudah dilakukan, tunggu beberapa saat atau klik
                tombol Refresh Status.
              </p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

function getPaymentStatusText(
  paymentStatus: string,
  midtransStatus?: string
): string {
  const status = (midtransStatus || paymentStatus || "").toLowerCase();

  if (
    status === "settlement" ||
    status === "capture" ||
    status === "completed"
  ) {
    return "Berhasil";
  }

  if (
    status === "cancel" ||
    status === "expire" ||
    status === "deny" ||
    status === "failed" ||
    status === "cancelled"
  ) {
    return "Gagal";
  }

  if (status === "pending" || status === "authorize") {
    return "Menunggu";
  }

  if (!status || status === "unknown") {
    return "Error";
  }

  return status.charAt(0).toUpperCase() + status.slice(1);
}

function getFailedMessage(
  paymentStatus: string,
  midtransStatus?: string
): string {
  if (midtransStatus === "expire") {
    return "Waktu pembayaran telah habis. Silakan buat pesanan baru.";
  }
  if (midtransStatus === "deny" || paymentStatus === "deny") {
    return "Pembayaran ditolak. Silakan gunakan metode pembayaran lain.";
  }
  if (midtransStatus === "cancel" || paymentStatus === "cancel") {
    return "Pembayaran dibatalkan. Silakan coba lagi.";
  }
  return "Pembayaran gagal. Silakan coba lagi atau hubungi customer service.";
}
