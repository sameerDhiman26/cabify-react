package com.cabify.cabify_backend.repository;
import com.cabify.cabify_backend.model.Ride;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.time.*;
import java.util.List;
public interface RideRepository extends JpaRepository<Ride,Long> {
 @Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
 @Query("SELECT r FROM Ride r WHERE r.id = :id")
 java.util.Optional<Ride> lockById(@Param("id") Long id);
 @Query("""
 SELECT r FROM Ride r WHERE r.status = 'ACTIVE' AND r.seats >= :seats
 AND (r.date > :today OR (r.date = :today AND r.time >= :now))
 AND LOWER(r.fromCity) LIKE LOWER(CONCAT('%', :origin, '%'))
 AND LOWER(r.toCity) LIKE LOWER(CONCAT('%', :destination, '%'))
 AND (:date IS NULL OR r.date = :date) AND (:time IS NULL OR r.time >= :time)
 ORDER BY r.date, r.time
 """)
 List<Ride> search(@Param("origin") String origin,@Param("destination") String destination,
 @Param("date") LocalDate date,@Param("time") LocalTime time,@Param("seats") int seats,
 @Param("today") LocalDate today,@Param("now") LocalTime now);
}
