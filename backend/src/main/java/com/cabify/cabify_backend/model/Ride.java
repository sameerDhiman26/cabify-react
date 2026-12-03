package com.cabify.cabify_backend.model;
import jakarta.persistence.*;
import java.time.*;
import java.math.BigDecimal;
import com.fasterxml.jackson.annotation.JsonProperty;
@Entity @Table(name="rides")
public class Ride {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long id;
 @Column(nullable=false) public String driver;
 public String car;
 @JsonProperty("from") @Column(name="from_city",nullable=false) public String fromCity;
 @JsonProperty("to") @Column(name="to_city",nullable=false) public String toCity;
 @Column(name="ride_date",nullable=false) public LocalDate date;
 @Column(name="ride_time",nullable=false) public LocalTime time;
 @Column(nullable=false) public int seats;
 @Column(nullable=false,precision=12,scale=2) public BigDecimal price;
 @Column(nullable=false) public String status="ACTIVE";
 public Long driverId;
}
