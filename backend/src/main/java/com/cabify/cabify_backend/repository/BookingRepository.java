package com.cabify.cabify_backend.repository;
import com.cabify.cabify_backend.model.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface BookingRepository extends JpaRepository<Booking,Long> {
 List<Booking> findByUserIdOrderByIdDesc(Long userId);
}
