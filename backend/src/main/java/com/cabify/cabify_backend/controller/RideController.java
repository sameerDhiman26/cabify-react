package com.cabify.cabify_backend.controller;
import com.cabify.cabify_backend.model.Ride;
import com.cabify.cabify_backend.repository.RideRepository;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import org.springframework.format.annotation.DateTimeFormat;
import java.time.*;
import java.util.List;
@RestController @RequestMapping("/api/rides")
public class RideController {
 private final RideRepository rides;
 public RideController(RideRepository rides){this.rides=rides;}
 @GetMapping
 public List<Ride> search(@RequestParam(defaultValue="") String from,
 @RequestParam(defaultValue="") String to,
 @RequestParam(required=false) @DateTimeFormat(iso=DateTimeFormat.ISO.DATE) LocalDate date,
 @RequestParam(required=false) @DateTimeFormat(iso=DateTimeFormat.ISO.TIME) LocalTime time,
 @RequestParam(defaultValue="1") int passengers){
 if(passengers<1) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Passengers must be positive");
 LocalDateTime now=LocalDateTime.now(ZoneId.of("Asia/Kolkata"));
 return rides.search(from.trim(),to.trim(),date,time,passengers,now.toLocalDate(),now.toLocalTime());
 }
}
