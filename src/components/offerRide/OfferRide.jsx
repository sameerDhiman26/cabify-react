
import { useState } from "react";
import "./offerRide.css";

function OfferRide() {

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [seats, setSeats] = useState("");
  const [price, setPrice] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  const handleSubmit = async (e) => {

    e.preventDefault();

    if (
      !from.trim() ||
      !to.trim() ||
      !seats ||
      !price ||
      !date ||
      !time
    ) {
      alert("Please fill all the fields.");
      return;
    }

    const offerRideData = {
      from: from.trim(),
      to: to.trim(),
      passengers: seats,
      date,
      time,
      price,
      status: "active",
    };

    try {

      const response = await fetch("http://localhost:3000/ride", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(offerRideData),
      });

      if (!response.ok) {
        throw new Error("Failed to publish ride");
      }

      const data = await response.json();

      console.log("Ride Published Successfully");
      console.log(data);

      alert("Your ride has been published successfully!");

      setFrom("");
      setTo("");
      setSeats("");
      setPrice("");
      setDate("");
      setTime("");

    } catch (error) {

      console.error(error);
      alert("Error! Make sure json-server is running.");

    }

  };

  return (

    <div className="offerRide">

      <h1>Offer Ride</h1>

      <form onSubmit={handleSubmit}>

        <input
          className="from"
          type="text"
          placeholder="From (City)"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
        />

        <input
          className="to"
          type="text"
          placeholder="To (City)"
          value={to}
          onChange={(e) => setTo(e.target.value)}
        />

        <div className="row">

          <div className="input-box">
            <input
              className="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          <div className="input-box">
            <input
              className="time"
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />
          </div>

        </div>

        <div className="row">

          <input
            className="seats"
            type="number"
            placeholder="Seats"
            min="1"
            value={seats}
            onChange={(e) => setSeats(e.target.value)}
          />

          <input
            className="price"
            type="number"
            placeholder="₹ Price"
            min="0"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />

        </div>

        <button className="publish-btn" type="submit">
          Publish Ride
        </button>

      </form>

    </div>

  );

}

export default OfferRide;
