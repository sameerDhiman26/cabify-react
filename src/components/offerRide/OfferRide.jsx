import { useState } from "react";
import "./offerRide.css";

function OfferRide() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [seats, setSeats] = useState("");
  const [price, setPrice] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [publishing, setPublishing] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!from.trim() || !to.trim() || !seats || !price || !date || !time) {
      alert("Please fill all the fields.");
      return;
    }

    // Login.jsx stores the logged-in backend user in localStorage.
    const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
    if (!currentUser?.id) {
      alert("Please log in again before publishing a ride.");
      return;
    }

    const rideData = {
      driverId: Number(currentUser.id),
      driver: currentUser.name || "Cabify Driver",
      car: "",
      from: from.trim(),
      to: to.trim(),
      date,
      time,
      seats: Number(seats),
      price: Number(price),
    };

    try {
      setPublishing(true);

      const response = await fetch("http://localhost:8080/api/rides", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rideData),
      });

      const responseText = await response.text();
      let data = {};
      try {
        data = responseText ? JSON.parse(responseText) : {};
      } catch {
        data = { message: responseText };
      }

      if (!response.ok) {
        throw new Error(data.message || data.error || `Request failed (${response.status})`);
      }

      alert("Your ride has been published successfully!");
      setFrom("");
      setTo("");
      setSeats("");
      setPrice("");
      setDate("");
      setTime("");
    } catch (error) {
      console.error("Publish ride error:", error);
      alert(error.message || "Failed to publish ride. Please check that the Spring Boot backend is running.");
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="offerRide">
      <h1>Offer Ride</h1>
      <form onSubmit={handleSubmit}>
        <input className="from" type="text" placeholder="From (City)" value={from}
          onChange={(e) => setFrom(e.target.value)} required />
        <input className="to" type="text" placeholder="To (City)" value={to}
          onChange={(e) => setTo(e.target.value)} required />

        <div className="row">
          <div className="input-box">
            <input className="date" type="date" value={date}
              onChange={(e) => setDate(e.target.value)} required />
          </div>
          <div className="input-box">
            <input className="time" type="time" value={time}
              onChange={(e) => setTime(e.target.value)} required />
          </div>
        </div>

        <div className="row">
          <input className="seats" type="number" placeholder="Seats" min="1"
            value={seats} onChange={(e) => setSeats(e.target.value)} required />
          <input className="price" type="number" placeholder="₹ Price" min="0" step="0.01"
            value={price} onChange={(e) => setPrice(e.target.value)} required />
        </div>

        <button className="publish-btn" type="submit" disabled={publishing}>
          {publishing ? "Publishing..." : "Publish Ride"}
        </button>
      </form>
    </div>
  );
}

export default OfferRide;