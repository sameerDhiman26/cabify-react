package com.cabify.cabify_backend.controller;

import com.cabify.cabify_backend.model.Ride;
import com.cabify.cabify_backend.model.User;
import com.cabify.cabify_backend.repository.RideRepository;
import com.cabify.cabify_backend.repository.UserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.Map;

@RestController
@RequestMapping("/api/offerride")
public class OfferRideController {

    private final RideRepository rideRepository;
    private final UserRepository userRepository;

    public OfferRideController(RideRepository rideRepository, UserRepository userRepository) {
        this.rideRepository = rideRepository;
        this.userRepository = userRepository;
    }

    // ---------- request body ----------

    public record OfferRideRequest(
            @NotBlank String from,
            @NotBlank String to,
            @NotNull LocalDate date,
            @NotNull LocalTime time,
            @Min(1) int seats,
            @NotNull @DecimalMin("0.0") BigDecimal price,
            @NotNull Long driverId
    ) {
    }

    // ---------- publish a ride ----------

    @PostMapping
    public ResponseEntity<?> offerRide(@Valid @RequestBody OfferRideRequest request) {

        User driver = userRepository.findById(request.driverId()).orElse(null);

        if (driver == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "User not found, please login again"));
        }

        LocalDateTime now = LocalDateTime.now(ZoneId.of("Asia/Kolkata"));

        if (LocalDateTime.of(request.date(), request.time()).isBefore(now)) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", "Ride date and time must be in the future"));
        }

        Ride ride = new Ride();
        ride.fromCity = request.from().trim();
        ride.toCity = request.to().trim();
        ride.date = request.date();
        ride.time = request.time();
        ride.seats = request.seats();
        ride.price = request.price();
        ride.driver = driver.getName();
        ride.driverId = driver.getId();
        ride.status = "ACTIVE";

        Ride saved = rideRepository.save(ride);

        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }
}