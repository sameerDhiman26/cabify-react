package com.cabify.cabify_backend.model;
import jakarta.persistence.*;
import java.math.BigDecimal;
@Entity @Table(name="bookings")
public class Booking {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long id;
 @ManyToOne(optional=false) @JoinColumn(name="user_id") public User user;
 @ManyToOne(optional=false) @JoinColumn(name="ride_id") public Ride ride;
 @Column(nullable=false) public String status="UPCOMING";
 @Column(nullable=false,precision=12,scale=2) public BigDecimal savings=BigDecimal.ZERO;
 @Column(nullable=false,columnDefinition="int default 1") public int passengers=1;
 @Column(precision=12,scale=2) public BigDecimal totalFare;
 public Integer rating;
}
