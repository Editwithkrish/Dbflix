USE `Movie Rental`;

-- New rental processing: JSON array of inventory_ids and days
DROP PROCEDURE IF EXISTS sp_new_rental;
DELIMITER $$
CREATE PROCEDURE sp_new_rental(
  IN p_customer_id INT,
  IN p_inventory_ids JSON,
  IN p_days INT
)
BEGIN
  DECLARE v_rental_id INT;
  DECLARE v_rental_code VARCHAR(40);
  DECLARE v_total DECIMAL(10,2) DEFAULT 0.00;

  IF fn_validate_customer_eligibility(p_customer_id) = 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Customer not eligible';
  END IF;

  START TRANSACTION;

  SET v_rental_code = fn_generate_rental_code();
  INSERT INTO rentals(rental_code, customer_id, rental_date, due_date, status)
  VALUES (v_rental_code, p_customer_id, NOW(), DATE_ADD(NOW(), INTERVAL p_days DAY), 'rented');
  SET v_rental_id = LAST_INSERT_ID();

  -- Iterate JSON array of inventory ids
  WITH inv AS (
    SELECT CAST(JSON_EXTRACT(p_inventory_ids, CONCAT('$[', n, ']')) AS UNSIGNED) AS inventory_id
    FROM (
      SELECT 0 AS n UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4
      UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9
    ) AS nums
    WHERE JSON_EXTRACT(p_inventory_ids, CONCAT('$[', n, ']')) IS NOT NULL
  )
  SELECT 1 INTO v_total; -- dummy to allow statement grouping

  -- Create items and update inventory
  BEGIN
    DECLARE done INT DEFAULT 0;
    DECLARE v_inv_id INT;
    DECLARE cur CURSOR FOR SELECT inventory_id FROM inv;
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = 1;

    OPEN cur;
    read_loop: LOOP
      FETCH cur INTO v_inv_id;
      IF done = 1 THEN LEAVE read_loop; END IF;

      -- Check availability
      IF (SELECT status FROM inventory WHERE inventory_id = v_inv_id) <> 'available' THEN
        ROLLBACK;
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Inventory not available';
      END IF;

      -- Get daily price from movie
      INSERT INTO rental_items(rental_id, inventory_id, daily_price, days)
      SELECT v_rental_id, v_inv_id, m.rental_price, p_days
      FROM inventory i JOIN movies m ON i.movie_id = m.movie_id
      WHERE i.inventory_id = v_inv_id;

      UPDATE inventory SET status = 'rented' WHERE inventory_id = v_inv_id;

      -- Accumulate total
      SET v_total = v_total + (SELECT rental_price FROM movies m JOIN inventory i ON m.movie_id = i.movie_id WHERE i.inventory_id = v_inv_id) * p_days;
    END LOOP;
    CLOSE cur;
  END;

  UPDATE rentals SET total_amount = v_total WHERE rental_id = v_rental_id;

  COMMIT;
END$$
DELIMITER ;

-- Late fee calculation for a rental
DROP PROCEDURE IF EXISTS sp_apply_late_fee;
DELIMITER $$
CREATE PROCEDURE sp_apply_late_fee(IN p_rental_id INT)
BEGIN
  DECLARE v_due DATETIME;
  DECLARE v_total_late DECIMAL(10,2) DEFAULT 0.00;

  SELECT due_date INTO v_due FROM rentals WHERE rental_id = p_rental_id;

  START TRANSACTION;
  UPDATE rental_items SET 
    late_fee = CASE 
      WHEN returned_date IS NULL THEN 0.00
      ELSE fn_calculate_late_fee(v_due, returned_date, daily_price)
    END
  WHERE rental_id = p_rental_id;

  SELECT IFNULL(SUM(late_fee),0.00) INTO v_total_late FROM rental_items WHERE rental_id = p_rental_id;
  UPDATE rentals SET total_late_fee = v_total_late WHERE rental_id = p_rental_id;
  COMMIT;
END$$
DELIMITER ;

-- Inventory management update
DROP PROCEDURE IF EXISTS sp_update_inventory_status;
DELIMITER $$
CREATE PROCEDURE sp_update_inventory_status(IN p_inventory_id INT, IN p_status ENUM('available','rented','maintenance'))
BEGIN
  UPDATE inventory SET status = p_status WHERE inventory_id = p_inventory_id;
END$$
DELIMITER ;

-- Customer account updates
DROP PROCEDURE IF EXISTS sp_update_customer_account;
DELIMITER $$
CREATE PROCEDURE sp_update_customer_account(
  IN p_customer_id INT,
  IN p_status ENUM('active','suspended','closed'),
  IN p_balance_delta DECIMAL(10,2)
)
BEGIN
  UPDATE customers 
  SET status = p_status,
      balance = balance + p_balance_delta
  WHERE customer_id = p_customer_id;
END$$
DELIMITER ;

-- Batch processing overdue rentals using cursor
DROP PROCEDURE IF EXISTS sp_batch_process_overdue_rentals;
DELIMITER $$
CREATE PROCEDURE sp_batch_process_overdue_rentals()
BEGIN
  DECLARE v_rental_id INT;
  DECLARE done INT DEFAULT 0;
  DECLARE cur CURSOR FOR 
    SELECT rental_id 
    FROM rentals 
    WHERE status IN ('rented','overdue') AND due_date < NOW();
  DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = 1;

  OPEN cur;
  process_loop: LOOP
    FETCH cur INTO v_rental_id;
    IF done = 1 THEN LEAVE process_loop; END IF;
    -- Apply late fee and mark as overdue
    CALL sp_apply_late_fee(v_rental_id);
    UPDATE rentals SET status = 'overdue' WHERE rental_id = v_rental_id AND return_date IS NULL;
  END LOOP;
  CLOSE cur;
END$$
DELIMITER ;

-- Generate periodic revenue report using cursor (collects into temporary table)
DROP PROCEDURE IF EXISTS sp_generate_periodic_reports;
DELIMITER $$
CREATE PROCEDURE sp_generate_periodic_reports(IN p_start DATETIME, IN p_end DATETIME)
BEGIN
  CREATE TEMPORARY TABLE IF NOT EXISTS tmp_reports (
    movie_id INT,
    title VARCHAR(100),
    rentals_count INT,
    revenue DECIMAL(10,2)
  );
  TRUNCATE TABLE tmp_reports;

  INSERT INTO tmp_reports(movie_id, title, rentals_count, revenue)
  SELECT m.movie_id, m.title,
         COUNT(DISTINCT r.rental_id) AS rentals_count,
         IFNULL(SUM(ri.daily_price * ri.days + ri.late_fee), 0.00) AS revenue
  FROM movies m
  LEFT JOIN inventory i ON i.movie_id = m.movie_id
  LEFT JOIN rental_items ri ON ri.inventory_id = i.inventory_id
  LEFT JOIN rentals r ON r.rental_id = ri.rental_id
  WHERE r.rental_date BETWEEN p_start AND p_end
  GROUP BY m.movie_id, m.title;

  SELECT * FROM tmp_reports ORDER BY revenue DESC;
END$$
DELIMITER ;