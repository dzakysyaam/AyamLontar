DO $$
BEGIN
    IF EXISTS (
        SELECT 1 
        FROM information_schema.table_constraints 
        WHERE constraint_name = 'order_items_order_id_key' 
        AND table_name = 'order_items'
    ) THEN
        ALTER TABLE order_items DROP CONSTRAINT order_items_order_id_key;
        RAISE NOTICE 'Constraint order_items_order_id_key has been removed';
    ELSE
        RAISE NOTICE 'Constraint order_items_order_id_key does not exist';
    END IF;
END $$;

SELECT 
    constraint_name, 
    constraint_type 
FROM information_schema.table_constraints 
WHERE table_name = 'order_items';
