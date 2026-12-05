package com.cabify.cabify_backend.controller;

import com.cabify.cabify_backend.model.Booking;
import com.cabify.cabify_backend.repository.*;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.*;
import org.springframework.web.server.ResponseStatusException;
import java.time.*;
import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {
    private final BookingRepository bookings;
    private final RideRepository rides;
    private final UserRepository users;
    public BookingController(BookingRepository bookings, RideRepository rides, UserRepository users) {
        this.bookings = bookings; this.rides = rides; this.users = users;
    }
    public record Request(Long userId, Long rideId, Integer passengers) {}
    public record Trip(Long id, Long userId, Long rideId, String driver, String car,
        String from, String to, LocalDate date, LocalTime time, int passengers,
        BigDecimal price, BigDecimal totalFare, String status, int remainingSeats) {}
    private Trip trip(Booking b) {
        var r = b.ride;
        return new Trip(b.id,b.user.getId(),r.id,r.driver,r.car,r.fromCity,r.toCity,r.date,r.time,
            b.passengers,r.price,b.totalFare,b.status,r.seats);
    }
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public Trip book(@RequestBody Request request) {
        if (request.userId()==null || request.rideId()==null || request.passengers()==null || request.passengers()<1)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Select at least one seat and log in.");
        var user=users.findById(request.userId()).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"User not found"));
        var ride=rides.lockById(request.rideId()).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Ride not found"));
        if (request.userId().equals(ride.driverId)) throw new ResponseStatusException(HttpStatus.CONFLICT,"You cannot book your own ride.");
        if (!"ACTIVE".equals(ride.status) || LocalDateTime.of(ride.date,ride.time).isBefore(LocalDateTime.now(ZoneId.of("Asia/Kolkata"))))
            throw new ResponseStatusException(HttpStatus.CONFLICT,"Ride is no longer available.");
        if (bookings.existsByUserIdAndRideIdAndStatus(request.userId(),request.rideId(),"UPCOMING"))
            throw new ResponseStatusException(HttpStatus.CONFLICT,"You have already booked this ride.");
        if (request.passengers()>ride.seats) throw new ResponseStatusException(HttpStatus.CONFLICT,"Only "+ride.seats+" seats remain.");
        Booking b=new Booking(); b.user=user; b.ride=ride; b.passengers=request.passengers();
        b.totalFare=ride.price.multiply(BigDecimal.valueOf(b.passengers));
        ride.seats-=b.passengers;
        rides.save(ride);
        return trip(bookings.save(b));
    }
    @GetMapping("/user/{userId}")
    @Transactional(readOnly=true)
    public List<Trip> trips(@PathVariable Long userId) {
        return bookings.findByUserIdOrderByIdDesc(userId).stream().map(this::trip).toList();
    }
    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<java.util.Map<String,String>> error(ResponseStatusException e) {
        return ResponseEntity.status(e.getStatusCode()).body(java.util.Map.of("message",e.getReason()));
    }
}
