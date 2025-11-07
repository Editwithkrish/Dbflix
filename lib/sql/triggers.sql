USE `Movie Rental`;

-- Audit helper procedure (optional inline for simplicity)
DROP PROCEDURE IF EXISTS sp_audit_log;
DELIMITER $$
CREATE PROCEDURE sp_audit_log(
  IN p_action VARCHAR(50),
  IN p_entity VARCHAR(50),
  IN p_entity_id INT,
  IN p_details JSON,
  IN p_user_id INT
)
BEGIN
  INSERT INTO audit_log(action, entity, entity_id, details, performed_by)
  VALUES (p_action, p_entity, p_entity_id, p_details, p_user_id);
END$$
DELIMITER ;

-- Inventory updates after rentals/returns
DROP TRIGGER IF EXISTS trg_rental_items_insert_inventory_update;
DELIMITER $$
CREATE TRIGGER trg_rental_items_insert_inventory_update
AFTER INSERT ON rental_items
FOR EACH ROW
BEGIN
  UPDATE inventory SET status = 'rented' WHERE inventory_id = NEW.inventory_id;
  CALL sp_audit_log('rent', 'inventory', NEW.inventory_id, JSON_OBJECT('rental_id', NEW.rental_id), NULL);
END$$
DELIMITER ;

DROP TRIGGER IF EXISTS trg_rental_items_update_return_inventory_update;
DELIMITER $$
CREATE TRIGGER trg_rental_items_update_return_inventory_update
AFTER UPDATE ON rental_items
FOR EACH ROW
BEGIN
  IF NEW.returned_date IS NOT NULL AND OLD.returned_date IS NULL THEN
    UPDATE inventory SET status = 'available' WHERE inventory_id = NEW.inventory_id;
    CALL sp_audit_log('return', 'inventory', NEW.inventory_id, JSON_OBJECT('rental_id', NEW.rental_id), NULL);
  END IF;
END$$
DELIMITER ;

-- Late fee application after item return
DROP TRIGGER IF EXISTS trg_rental_items_after_update_late_fee;
DELIMITER $$
CREATE TRIGGER trg_rental_items_after_update_late_fee
AFTER UPDATE ON rental_items
FOR EACH ROW
BEGIN
  IF NEW.returned_date IS NOT NULL AND OLD.returned_date IS NULL THEN
    UPDATE rentals r
    JOIN (
      SELECT rental_id, IFNULL(SUM(late_fee),0.00) AS total
      FROM rental_items WHERE rental_id = NEW.rental_id GROUP BY rental_id
    ) x ON x.rental_id = r.rental_id
    SET r.total_late_fee = x.total;
  END IF;
END$$
DELIMITER ;

-- Rental history logging
DROP TRIGGER IF EXISTS trg_rentals_status_change_history;
DELIMITER $$
CREATE TRIGGER trg_rentals_status_change_history
AFTER UPDATE ON rentals
FOR EACH ROW
BEGIN
  IF NEW.status <> OLD.status THEN
    CALL sp_audit_log('status_change', 'rental', NEW.rental_id, JSON_OBJECT('old', OLD.status, 'new', NEW.status), NULL);
  END IF;
END$$
DELIMITER ;

-- Customer status changes
DROP TRIGGER IF EXISTS trg_customers_status_change_audit;
DELIMITER $$
CREATE TRIGGER trg_customers_status_change_audit
AFTER UPDATE ON customers
FOR EACH ROW
BEGIN
  IF NEW.status <> OLD.status OR NEW.balance <> OLD.balance THEN
    CALL sp_audit_log('customer_update', 'customer', NEW.customer_id, JSON_OBJECT('old_status', OLD.status, 'new_status', NEW.status, 'old_balance', OLD.balance, 'new_balance', NEW.balance), NULL);
  END IF;
END$$
DELIMITER ;