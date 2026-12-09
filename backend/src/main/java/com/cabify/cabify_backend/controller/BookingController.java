package com.cabify.cabify_backend.controller;

import com.cabify.cabify_backend.model.Booking;
import com.cabify.cabify_backend.model.Ride;
import com.cabify.cabify_backend.repository.BookingRepository;
import com.cabify.cabify_backend.repository.RideRepository;
import com.cabify.cabify_backend.repository.UserRepository;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {
    private static final Set<String> ACTIVE_BOOKING_STATUSES = Set.of("UPCOMING", "ACCEPTED");

    private final BookingRepository bookings;
    private final RideRepository rides;
    private final UserRepository users;

    public BookingController(BookingRepository bookings, RideRepository rides, UserRepository users) {
        this.bookings = bookings;
        this.rides = rides;
        this.users = users;
    }

    public record Request(Long userId, Long rideId, Integer passengers) {}

    public record Trip(
        Long id,
        Long userId,
        String passengerName,
        String passengerEmail,
        Long rideId,
        Long driverId,
        String driver,
        String car,
        String from,
        String to,
        LocalDate date,
        LocalTime time,
        int passengers,
        BigDecimal price,
        BigDecimal totalFare,
        String status,
        int remainingSeats
    ) {}

    private Trip trip(Booking booking) {
        Ride ride = booking.ride;
        return new Trip(
            booking.id,
            booking.user.getId(),
            booking.user.getName(),
            booking.user.getEmail(),
            ride.id,
            ride.driverId,
            ride.driver,
            ride.car,
            ride.fromCity,
            ride.toCity,
            ride.date,
            ride.time,
            booking.passengers,
            ride.price,
            booking.totalFare,
            booking.status,
            ride.seats
        );
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public Trip book(@RequestBody Request request) {
        if (request.userId() == null || request.rideId() == null || request.passengers() == null || request.passengers() < 1) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Select at least one seat and log in.");
        }

        var user = users.findById(request.userId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        Ride ride = rides.lockById(request.rideId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ride not found"));

        if (request.userId().equals(ride.driverId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "You cannot book your own ride.");
        }
        if (!"ACTIVE".equals(ride.status) || LocalDateTime.of(ride.date, ride.time).isBefore(LocalDateTime.now(ZoneId.of("Asia/Kolkata")))) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ride is no longer available.");
        }
        if (bookings.existsByUserIdAndRideIdAndStatusIn(request.userId(), request.rideId(), ACTIVE_BOOKING_STATUSES)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "You have already booked this ride.");
        }
        if (request.passengers() > ride.seats) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Only " + ride.seats + " seats remain.");
        }

        Booking booking = new Booking();
        booking.user = user;
        booking.ride = ride;
        booking.passengers = request.passengers();
        booking.totalFare = ride.price.multiply(BigDecimal.valueOf(booking.passengers));
        // UPCOMING represents a booking awaiting the ride owner's decision.
        ride.seats -= booking.passengers;
        rides.save(ride);
        return trip(bookings.save(booking));
    }

    // Passenger's own bookings.
    @GetMapping("/user/{userId}")
    @Transactional(readOnly = true)
    public List<Trip> trips(@PathVariable Long userId) {
        return bookings.findByUserIdOrderByIdDesc(userId).stream().map(this::trip).toList();
    }

    // Booking requests received for rides offered by this driver.
    @GetMapping("/driver/{driverId}")
    @Transactional(readOnly = true)
    public List<Trip> rideRequests(@PathVariable Long driverId) {
        return bookings.findRideRequestsForDriver(driverId).stream().map(this::trip).toList();
    }

    @PutMapping("/{bookingId}/accept")
    @Transactional
    public Trip accept(@PathVariable Long bookingId, @RequestParam Long driverId) {
        Booking booking = getBookingForDriver(bookingId, driverId);
        if (!"UPCOMING".equals(booking.status)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This booking request is no longer pending.");
        }
        booking.status = "ACCEPTED";
        return trip(bookings.save(booking));
    }

    @PutMapping("/{bookingId}/cancel")
    @Transactional
    public Trip cancel(@PathVariable Long bookingId, @RequestParam Long driverId) {
        Booking booking = getBookingForDriver(bookingId, driverId);
        if (!"UPCOMING".equals(booking.status) && !"ACCEPTED".equals(booking.status)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This booking cannot be cancelled now.");
        }

        Ride ride = rides.lockById(booking.ride.id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ride not found"));
        ride.seats += booking.passengers;
        rides.save(ride);
        booking.status = "CANCELLED";
        return trip(bookings.save(booking));
    }

    private Booking getBookingForDriver(Long bookingId, Long driverId) {
        if (driverId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Driver ID is required.");
        }
        Booking booking = bookings.findBookingDetailsById(bookingId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Booking not found."));
        if (!driverId.equals(booking.ride.driverId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only manage requests for your own rides.");
        }
        return booking;
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, String>> error(ResponseStatusException exception) {
        return ResponseEntity.status(exception.getStatusCode())
            .body(Map.of("message", exception.getReason() == null ? "Request failed" : exception.getReason()));
    }
}