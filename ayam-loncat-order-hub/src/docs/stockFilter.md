# Menu Stock Filter Documentation

## 🎯 Overview
Sistem sekarang memiliki filter stok otomatis untuk **menyembunyikan jumlah stok** jika stok rendah, bukan menyembunyikan item menunya.

## 🔧 How It Works

### Customer View
- **Item tetap terlihat** - Menu dengan stok rendah tetap ditampilkan
- **Stok disembunyikan** - Jumlah stok tidak ditampilkan jika < 3
- **Tombol aktif** - Customer masih bisa menambah item ke keranjang

### Stock Display Logic
```typescript
// Stock info ditampilkan hanya jika:
showStock = stock >= 3 && stock <= 5

// Stock info disembunyikan jika:
stock < 3  -> Tidak ada info stok
stock > 5  -> Tidak ada info stok (cukup)
stock = 0  -> Out of Stock overlay
```

## 📋 Implementation Details

### `transformMenuItems()` Function
```typescript
export function transformMenuItems(items: MenuItem[], language: 'id' | 'en' = 'id'): MenuItem[] {
  return items
    .filter((item) => item.is_active) // Only filter inactive items
    .map((item) => ({
      ...translateMenuItem(item, language),
      id: String(item.id),
      // Hide stock quantity if low stock, but keep the item visible
      stock: item.stock !== undefined && item.stock !== null && item.stock < 3 ? null : item.stock,
      showStock: item.stock !== undefined && item.stock !== null && item.stock >= 3,
    }));
}
```

### MenuCard Component
```typescript
const showStockInfo = (item as any).showStock && item.stock <= 5 && item.stock > 0;

// Stock info hanya ditampilkan jika:
// - showStock = true (stock >= 3)
// - stock <= 5 (stok menipis)
// - stock > 0 (masih ada stok)
```

## 🎯 User Experience

### ✅ What Customer Sees
- **Stok >= 3**: Tidak ada info stok (normal)
- **Stok 1-2**: Item terlihat, tidak ada info stok
- **Stok 0**: Out of Stock overlay

### ✅ Benefits
- Customer tidak frustrasi melihat "Stok: 2"
- Item tetap bisa diorder selama masih ada
- Tidak ada kehilangan penjualan karena item tersembunyi
- Admin tetap bisa monitoring stok rendah

## 🔄 Threshold Settings
- **Default**: 3 items
- **Logic**: `stock < 3` = stok disembunyikan
- **Display**: `3 <= stock <= 5` = tampilkan "Stok: X"
