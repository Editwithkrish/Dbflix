USE `Movie Rental`;

-- Cursor-driven bulk update: mark long-unreturned rentals as lost and charge fee
DROP PROCEDURE IF EXISTS sp_bulk_mark_lost_and_charge;
DELIMITER $$
CREATE PROCEDURE sp_bulk_mark_lost_and_charge(IN p_grace_days INT, IN p_lost_fee DECIMAL(10,2))
BEGIN
  DECLARE done INT DEFAULT 0;
  DECLARE v_rental_item_id INT;
  DECLARE v_rental_id INT;
  DECLARE v_inventory_id INT;
  DECLARE v_customer_id INT;

  DECLARE cur CURSOR FOR
    SELECT ri.rental_item_id, ri.rental_id, ri.inventory_id, r.customer_id
    FROM rental_items ri
    JOIN rentals r ON r.rental_id = ri.rental_id
    WHERE ri.returned_date IS NULL
      AND r.due_date < DATE_SUB(NOW(), INTERVAL p_grace_days DAY)
      AND r.status <> 'closed';

  DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = 1;

  START TRANSACTION;

  OPEN cur;
  process_loop: LOOP
    FETCH cur INTO v_rental_item_id, v_rental_id, v_inventory_id, v_customer_id;
    IF done = 1 THEN LEAVE process_loop; END IF;

    -- Mark item as returned with today to stop further late fees
    UPDATE rental_items 
      SET returned_date = NOW(), late_fee = late_fee
      WHERE rental_item_id = v_rental_item_id;

    -- Update inventory to maintenance (lost)
    UPDATE inventory SET status = 'maintenance' WHERE inventory_id = v_inventory_id;

    -- Charge lost fee to customer balance
    UPDATE customers SET balance = balance + p_lost_fee WHERE customer_id = v_customer_id;

    -- Audit
    CALL sp_audit_log('lost_charge', 'rental_item', v_rental_item_id, JSON_OBJECT('lost_fee', p_lost_fee), NULL);
  END LOOP;
  CLOSE cur;

  -- Recompute rental late fee totals
  UPDATE rentals r
  LEFT JOIN (
    SELECT rental_id, IFNULL(SUM(late_fee),0.00) AS total
    FROM rental_items GROUP BY rental_id
  ) x ON x.rental_id = r.rental_id
  SET r.total_late_fee = IFNULL(x.total,0.00)
  WHERE r.status <> 'closed';

  COMMIT;
END$$
DELIMITER ;