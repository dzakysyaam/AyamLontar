import { LanguageProvider } from '@/contexts/LanguageContext';
import { CartProvider } from '@/contexts/CartContext';

interface CheckoutWrapperProps {
  children: React.ReactNode;
}

export function CheckoutWrapper({ children }: CheckoutWrapperProps) {
  return (
    <LanguageProvider>
      <CartProvider>
        {children}
      </CartProvider>
    </LanguageProvider>
  );
}
