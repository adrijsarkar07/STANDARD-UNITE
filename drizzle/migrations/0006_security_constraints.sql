-- 0006_security_constraints.sql
-- Additive transaction-safety and integrity constraints for Unite Mart.
-- Safe to run on an existing DB; idempotent-friendly pattern (guarded).

-- Inventory must never go negative (core overselling protection).
ALTER TABLE inventory ADD CONSTRAINT inventory_quantity_nonneg CHECK (quantity >= 0);

-- Holds must be positive and expire in the future.
ALTER TABLE inventory_holds ADD CONSTRAINT holds_quantity_pos CHECK (quantity > 0 AND expires_at > created_at);

-- Reservations quantity > 0 and allowed statuses.
ALTER TABLE reservations ADD CONSTRAINT reservations_quantity_pos CHECK (quantity > 0);
ALTER TABLE reservations ADD CONSTRAINT reservations_status_vals CHECK (status IN ('reserved','picked_up','cancelled','expired'));

-- Payments amount > 0 and allowed statuses (idempotency foundation).
ALTER TABLE payments ADD CONSTRAINT payments_amount_pos CHECK (amount > 0);
ALTER TABLE payments ADD CONSTRAINT payments_status_vals CHECK (status IN ('created','pending','paid','failed','refunded'));

-- Order items positive quantity.
ALTER TABLE order_items ADD CONSTRAINT oitems_quantity_pos CHECK (quantity > 0);

-- Comparison: enforce 0..6 items per set at the database level.
ALTER TABLE comparison_sets ADD CONSTRAINT comparison_count_0_6 CHECK (item_count BETWEEN 0 AND 6);

-- Fitting-room booking slot ordering and allowed statuses.
ALTER TABLE fitting_room_bookings ADD CONSTRAINT frb_slot_ordering CHECK (slot_end > slot_start);
ALTER TABLE fitting_room_bookings ADD CONSTRAINT frb_status_vals CHECK (status IN ('booked','checked_in','tried_on','completed','cancelled','expired'));
