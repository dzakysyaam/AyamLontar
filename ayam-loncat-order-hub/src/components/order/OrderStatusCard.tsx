interface Props {
  order: any;
}

export function OrderStatusCard({ order }: Props) {
  const payment = order.payment;

  const statusColor =
    payment?.status === "completed"
      ? "text-green-600"
      : payment?.status === "pending"
      ? "text-orange-600"
      : "text-gray-500";

  return (
    <div className="bg-white rounded-2xl shadow-md border border-orange-100 p-6 space-y-5">
      {/* HEADER */}
      <div className="text-center space-y-1">
        <h2 className="text-xl font-bold text-orange-600">
          {order.order_number}
        </h2>
        <p className="text-sm text-muted-foreground">
          Status Pesanan
        </p>
        <p className={`font-semibold capitalize ${statusColor}`}>
          {order.status}
        </p>
      </div>

      {/* INFO */}
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <p className="text-muted-foreground">Metode Pembayaran</p>
          <p className="font-semibold uppercase">
            {payment?.payment_method || "-"}
          </p>
        </div>
        <div>
          <p className="text-muted-foreground">Status Pembayaran</p>
          <p className={`font-semibold capitalize ${statusColor}`}>
            {payment?.status || "menunggu"}
          </p>
        </div>
      </div>

      {/* ITEMS */}
      <div className="border-t pt-4 space-y-3">
        <h3 className="font-semibold text-orange-600">
          Detail Pesanan
        </h3>

        {order.items.map((item: any) => (
          <div
            key={item.id}
            className="flex items-center gap-3 bg-orange-50 rounded-xl p-3"
          >
            <img
              src={item.menu_image || "/placeholder-food.png"}
              alt={item.menu_name}
              className="w-16 h-16 rounded-lg object-cover border"
            />

            <div className="flex-1">
              <p className="font-medium">{item.menu_name}</p>
              <p className="text-xs text-muted-foreground">
                {item.quantity} × Rp{" "}
                {Number(item.price).toLocaleString("id-ID")}
              </p>
            </div>

            <div className="font-semibold text-sm">
              Rp{" "}
              {Number(item.subtotal).toLocaleString("id-ID")}
            </div>
          </div>
        ))}
      </div>

      {/* TOTAL */}
      <div className="border-t pt-4 space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Subtotal</span>
          <span>
            Rp{" "}
            {Number(order.subtotal_amount).toLocaleString("id-ID")}
          </span>
        </div>

        <div className="flex justify-between">
          <span className="text-muted-foreground">Pajak (10%)</span>
          <span>
            Rp{" "}
            {Number(order.tax_amount).toLocaleString("id-ID")}
          </span>
        </div>

        <div className="flex justify-between text-lg font-bold text-orange-600">
          <span>Total</span>
          <span>
            Rp{" "}
            {Number(order.total_amount).toLocaleString("id-ID")}
          </span>
        </div>
      </div>
    </div>
  );
}
