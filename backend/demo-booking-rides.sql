-- Optional test data; run once after starting Spring Boot.
USE cabify_db;
INSERT INTO rides (driver,car,from_city,to_city,ride_date,ride_time,seats,price,status)
VALUES ('Demo Driver','Swift Dzire','Chandigarh','Delhi',DATE_ADD(CURDATE(), INTERVAL 1 DAY),'10:00:00',3,550,'ACTIVE');
