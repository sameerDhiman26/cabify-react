package com.cabify.cabify_backend.controller;

import com.cabify.cabify_backend.model.Ride;
import com.cabify.cabify_backend.model.User;
import com.cabify.cabify_backend.repository.RideRepository;
import com.cabify.cabify_backend.repository.UserRepository;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.*;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/rides")
public class RideController {
    private final RideRepository rides;
    private final UserRepository users;

    public RideController(RideRepository rides, UserRepository users) {
        this.rides = rides;
        this.users = users;
    }

    public record CreateRideRequest(
        Long driverId,
        String driver,
        String car,
        String from,
        String to,
        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
        @DateTimeFormat(iso = DateTimeFormat.ISO.TIME) LocalTime time,
        Integer seats,
        BigDecimal price
    ) {}

    @PostMapping
    public ResponseEntity<?> create(@RequestBody CreateRideRequest request) {
        if (request.driverId() == null || request.from() == null || request.from().isBlank()
                || request.to() == null || request.to().isBlank()
                || request.date() == null || request.time() == null
                || request.seats() == null || request.seats() < 1
                || request.price() == null || request.price().compareTo(BigDecimal.ZERO) < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please provide valid ride details and log in.");
        }

        User user = users.findById(request.driverId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Logged-in user not found. Please log in again."));

        Ride ride = new Ride();
        ride.driverId = user.getId();
        ride.driver = (request.driver() == null || request.driver().isBlank())
            ? user.getName() : request.driver().trim();
        ride.car = request.car();
        ride.fromCity = request.from().trim();
        ride.toCity = request.to().trim();
        ride.date = request.date();
        ride.time = request.time();
        ride.seats = request.seats();
        ride.price = request.price();
        ride.status = "ACTIVE";

        return ResponseEntity.status(HttpStatus.CREATED).body(rides.save(ride));
    }

    @GetMapping
    public List<Ride> search(
        @RequestParam(defaultValue = "") String from,
        @RequestParam(defaultValue = "") String to,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.TIME) LocalTime time,
        @RequestParam(defaultValue = "1") int passengers
    ) {
        if (passengers < 1) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Passengers must be positive");
        }
        LocalDateTime now = LocalDateTime.now(ZoneId.of("Asia/Kolkata"));
        return rides.search(from.trim(), to.trim(), date, time, passengers,
            now.toLocalDate(), now.toLocalTime());
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, String>> error(ResponseStatusException e) {
        return ResponseEntity.status(e.getStatusCode())
            .body(Map.of("message", e.getReason() == null ? "Request failed" : e.getReason()));
    }
}