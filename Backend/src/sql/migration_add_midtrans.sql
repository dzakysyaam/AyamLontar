DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'payments' AND column_name = 'midtrans_order_id') THEN
        ALTER TABLE payments ADD COLUMN midtrans_order_id text;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'payments' AND column_name = 'midtrans_transaction_id') THEN
        ALTER TABLE payments ADD COLUMN midtrans_transaction_id text;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'payments' AND column_name = 'midtrans_transaction_status') THEN
        ALTER TABLE payments ADD COLUMN midtrans_transaction_status text;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'payments' AND column_name = 'midtrans_payment_type') THEN
        ALTER TABLE payments ADD COLUMN midtrans_payment_type text;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'payments' AND column_name = 'midtrans_va_number') THEN
        ALTER TABLE payments ADD COLUMN midtrans_va_number text;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'payments' AND column_name = 'midtrans_bank') THEN
        ALTER TABLE payments ADD COLUMN midtrans_bank text;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'payments' AND column_name = 'midtrans_expiry_time') THEN
        ALTER TABLE payments ADD COLUMN midtrans_expiry_time timestamptz;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'payments' AND column_name = 'midtrans_metadata') THEN
        ALTER TABLE payments ADD COLUMN midtrans_metadata jsonb DEFAULT '{}'::jsonb;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'payments' AND column_name = 'updated_at') THEN
        ALTER TABLE payments ADD COLUMN updated_at timestamptz DEFAULT now();
    END IF;
END $$;

ALTER TABLE payments DROP CONSTRAINT IF EXISTS payments_payment_method_check;
ALTER TABLE payments ADD CONSTRAINT payments_payment_method_check 
    CHECK (payment_method IN ('cash','card','qris','transfer','midtrans'));

ALTER TABLE payments DROP CONSTRAINT IF EXISTS payments_status_check;
ALTER TABLE payments ADD CONSTRAINT payments_status_check 
    CHECK (status IN ('pending','settlement','capture','authorize','deny','cancel','expire','refund','partial_refund','chargeback','partial_chargeback','completed','failed','refunded'));

ALTER TABLE payments ALTER COLUMN status SET DEFAULT 'pending';

CREATE INDEX IF NOT EXISTS idx_payments_midtrans_order_id ON payments(midtrans_order_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);
