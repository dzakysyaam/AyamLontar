import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Footer } from "@/components/Footer";
import { getOrderByNumber } from "@/lib/api";

function mapOrderStatus(status: string) {
  if (status === "pending") return "Sedang dibuat";
  if (status === "completed") return "Pesanan selesai";
  return status;
}

function mapPaymentStatus(status?: string) {
  if (!status || status === "pending") return "Belum dibayar";
  if (status === "completed" || status === "settlement")
    return "Sudah dibayar";
  return status;
}

export default function OrderStatus() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const orderNumber = params.get("order");

  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  async function loadOrder() {
    if (!orderNumber) return;
    try {
      const data = await getOrderByNumber(orderNumber);
      setOrder(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrder();
    const timer = setInterval(loadOrder, 5000);
    return () => clearInterval(timer);
  }, []);

  if (loading) {
    return <div className="p-6 text-center">Memuat pesanan...</div>;
  }

  if (!order) {
    return <div className="p-6 text-center">Pesanan tidak ditemukan</div>;
  }

  const payment = order.payment;

  return (
    <div className="min-h-screen bg-[#FFF7ED] flex flex-col">
      <main className="flex-1 container max-w-md mx-auto p-4 space-y-6">
        <h1 className="text-2xl font-bold text-center text-orange-600">
          Status Pesanan
        </h1>

        {/* INFO */}
        <div className="bg-white rounded-2xl shadow p-5 space-y-2">
          <div className="text-sm text-muted-foreground">Nomor Pesanan</div>
          <div className="font-bold text-lg">{order.order_number}</div>

          <Separator />

          <div className="flex justify-between text-sm">
            <span>Status Pesanan</span>
            <span className="font-semibold">
              {mapOrderStatus(order.status)}
            </span>
          </div>

          <div className="flex justify-between text-sm">
            <span>Metode Pembayaran</span>
            <span className="font-semibold uppercase">
              {payment?.payment_method === "midtrans" ? "QRIS" : "CASH"}
            </span>
          </div>

          <div className="flex justify-between text-sm">
            <span>Status Pembayaran</span>
            <span className="font-semibold text-orange-600">
              {mapPaymentStatus(payment?.status)}
            </span>
          </div>
        </div>

        {/* ITEMS */}
        <div className="bg-white rounded-2xl shadow p-5 space-y-4">
          <h2 className="font-bold text-orange-600">Detail Pesanan</h2>

          {order.items.map((item: any) => (
            <div key={item.id} className="flex gap-3">
              <div className="h-16 w-16 rounded-xl bg-muted overflow-hidden">
                {item.menu?.image_url && (
                  <img
                    src={item.menu.image_url}
                    alt={item.menu_name}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
              

              <div className="flex-1">
                <div className="font-medium text-sm">
                  {item.menu_name}
                </div>
                <div className="text-xs text-muted-foreground">
                  {item.quantity} × Rp{" "}
                  {Number(item.price).toLocaleString("id-ID")}
                </div>
              </div>

              <div className="font-semibold text-sm">
                Rp{" "}
                {Number(item.subtotal).toLocaleString("id-ID")}
              </div>
            </div>
          ))}

          <Separator />


          <div className="flex justify-between text-sm">
            <span>Subtotal</span>
            <span>
              Rp{" "}
              {Number(order.subtotal_amount).toLocaleString("id-ID")}
            </span>
          </div>

          <div className="flex justify-between text-sm">
            <span>Pajak (10%)</span>
            <span>
              Rp{" "}
              {Number(order.tax_amount).toLocaleString("id-ID")}
            </span>
          </div>

          <Separator />

          <div className="flex justify-between text-lg font-bold">
            <span>Total</span>
            <span className="text-orange-600">
              Rp{" "}
              {Number(order.total_amount).toLocaleString("id-ID")}
            </span>
          </div>
        </div>

        <Button
          size="lg"
          className="w-full bg-orange-500 hover:bg-orange-600"
          onClick={() => navigate("/")}
        >
          Kembali ke Beranda
        </Button>
      </main>

      <Footer />
    </div>
  );
}
