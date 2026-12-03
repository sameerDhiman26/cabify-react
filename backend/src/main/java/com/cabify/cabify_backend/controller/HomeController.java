package com.cabify.cabify_backend.controller;
import com.cabify.cabify_backend.repository.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import java.util.*;
import java.math.BigDecimal;
import java.time.LocalDate;
@RestController @RequestMapping("/api/home")
public class HomeController {
 private final UserRepository users;
 private final BookingRepository bookings;
 public HomeController(UserRepository users,BookingRepository bookings){this.users=users;this.bookings=bookings;}
 public record RecentRide(String from,String to,LocalDate date,String status){}
 public record Dashboard(String name,long tripsCompleted,BigDecimal totalSavings,Double rating,List<RecentRide> recentRides){}
 @GetMapping("/{userId}")
 public Dashboard home(@PathVariable Long userId){
 var user=users.findById(userId).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"User not found"));
 var all=bookings.findByUserIdOrderByIdDesc(userId);
 var completed=all.stream().filter(b->"COMPLETED".equals(b.status)).toList();
 var savings=completed.stream().map(b->b.savings).reduce(BigDecimal.ZERO,BigDecimal::add);
 // Rating is received by the user on completed bookings, not the rating they give a driver.
 var avg=completed.stream().filter(b->b.rating!=null).mapToInt(b->b.rating).average();
 var recent=all.stream().limit(5).map(b->new RecentRide(b.ride.fromCity,b.ride.toCity,b.ride.date,b.status)).toList();
 return new Dashboard(user.getName(),completed.size(),savings,avg.isPresent()?avg.getAsDouble():null,recent);
 }
}
