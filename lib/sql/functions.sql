USE `Movie Rental`;

-- Generate unique rental code
DROP FUNCTION IF EXISTS fn_generate_rental_code;
DELIMITER $$
CREATE FUNCTION fn_generate_rental_code()
RETURNS VARCHAR(40)
DETERMINISTIC
BEGIN
  RETURN CONCAT('R-', DATE_FORMAT(NOW(), '%Y%m%d%H%i%s'), '-', LPAD(FLOOR(RAND()*1000), 3, '0'));
END$$
DELIMITER ;

-- Calculate rental duration in days
DROP FUNCTION IF EXISTS fn_rental_duration_days;
DELIMITER $$
CREATE FUNCTION fn_rental_duration_days(p_start DATETIME, p_end DATETIME)
RETURNS INT
DETERMINISTIC
BEGIN
  RETURN TIMESTAMPDIFF(DAY, p_start, p_end);
END$$
DELIMITER ;

-- Calculate late fee based on due and return dates and daily price
DROP FUNCTION IF EXISTS fn_calculate_late_fee;
DELIMITER $$
CREATE FUNCTION fn_calculate_late_fee(p_due DATETIME, p_return DATETIME, p_daily_price DECIMAL(10,2))
RETURNS DECIMAL(10,2)
DETERMINISTIC
BEGIN
  DECLARE late_days INT;
  DECLARE fee DECIMAL(10,2);
  SET late_days = GREATEST(TIMESTAMPDIFF(DAY, p_due, p_return), 0);
  SET fee = late_days * p_daily_price * 0.5; -- 50% of daily price per late day
  RETURN fee;
END$$
DELIMITER ;

-- Movie availability: count of available copies
DROP FUNCTION IF EXISTS fn_movie_availability;
DELIMITER $$
CREATE FUNCTION fn_movie_availability(p_movie_id INT)
RETURNS INT
DETERMINISTIC
BEGIN
  DECLARE cnt INT;
  SELECT COUNT(*) INTO cnt FROM inventory WHERE movie_id = p_movie_id AND status = 'available';
  RETURN cnt;
END$$
DELIMITER ;

-- Validate customer eligibility: active and non-negative balance
DROP FUNCTION IF EXISTS fn_validate_customer_eligibility;
DELIMITER $$
CREATE FUNCTION fn_validate_customer_eligibility(p_customer_id INT)
RETURNS TINYINT(1)
DETERMINISTIC
BEGIN
  DECLARE eligible TINYINT(1) DEFAULT 0;
  SELECT CASE WHEN status = 'active' AND balance >= 0 THEN 1 ELSE 0 END
    INTO eligible
  FROM customers WHERE customer_id = p_customer_id;
  RETURN IFNULL(eligible, 0);
END$$
DELIMITER ;