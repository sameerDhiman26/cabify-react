package com.cabify.cabify_backend.repository;

import com.cabify.cabify_backend.model.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    boolean existsByUserIdAndRideIdAndStatusIn(Long userId, Long rideId, Collection<String> statuses);

    List<Booking> findByUserIdOrderByIdDesc(Long userId);

    @Query("select b from Booking b join fetch b.user join fetch b.ride where b.ride.driverId = :driverId order by b.id desc")
    List<Booking> findRideRequestsForDriver(@Param("driverId") Long driverId);

    @Query("select b from Booking b join fetch b.user join fetch b.ride where b.id = :bookingId")
    Optional<Booking> findBookingDetailsById(@Param("bookingId") Long bookingId);
}