import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./trips.css";

const DEMO_TRIPS = [
    {
        id: "demo-1",
        from: "Chandigarh",
        to: "Delhi",
        date: "2026-12-08",
        time: "08:30",
        passengers: 3,
        price: 550,
        status: "active"
    },
    {
        id: "demo-2",
        from: "Mohali",
        to: "Shimla",
        date: "2026-11-20",
        time: "07:00",
        passengers: 2,
        price: 700,
        status: "completed"
    },
    {
        id: "demo-3",
        from: "Panchkula",
        to: "Ambala",
        date: "2026-11-25",
        time: "10:00",
        passengers: 1,
        price: 250,
        status: "cancelled"
    }
];

function readTrips() {
    const savedTrips = localStorage.getItem("cabifyDemoTrips");
    if (savedTrips) {
        try {
            return JSON.parse(savedTrips);
        } catch {
            localStorage.removeItem("cabifyDemoTrips");
        }
    }
    localStorage.setItem("cabifyDemoTrips", JSON.stringify(DEMO_TRIPS));
    return DEMO_TRIPS;
}

function Trips() {
    const navigate = useNavigate();
    const [allTrips, setAllTrips] = useState(readTrips);
    const [status, setStatus] = useState("active");

    useEffect(() => {
        localStorage.setItem("cabifyDemoTrips", JSON.stringify(allTrips));
    }, [allTrips]);

    const rides = allTrips.filter((ride) => ride.status === status);

    function updateTrip(id, nextStatus) {
        setAllTrips((previousTrips) =>
            previousTrips.map((ride) =>
                ride.id === id ? { ...ride, status: nextStatus } : ride
            )
        );
    }

    return (
        <div className="tripPage">
            <section className="top-main">
                <div className="top-header">
                    <h2>Rides Given</h2>
                    <p>Trips you have published and their booked passengers</p>
                </div>
                <button className="offer-link" onClick={() => navigate("/dashboard/offerride")}>
                    Offer new Ride
                </button>
            </section>

            <section className="filter-section">
                {["active", "completed", "cancelled"].map((item) => (
                    <button
                        key={item}
                        className={`filter-btn ${status === item ? "active" : ""}`}
                        onClick={() => setStatus(item)}
                    >
                        {item === "active" ? "Active Rides" : item[0].toUpperCase() + item.slice(1)}
                    </button>
                ))}
            </section>

            <section className="booking-box">
                <section id="ridesList" className="empty-box">
                    {rides.length === 0 ? (
                        <p>No rides found in this category.</p>
                    ) : (
                        <div className="rides-list">
                            {rides.map((ride) => (
                                <div className="trip-card" key={ride.id}>
                                    <div className="trip-route">
                                        <h3>{ride.from} → {ride.to}</h3>
                                    </div>
                                    <div className="trip-details">
                                        <p>Date: {ride.date}</p>
                                        <p>Time: {ride.time}</p>
                                        <p>Seats: {ride.passengers}</p>
                                        <p>Price: ₹{ride.price}</p>
                                        <p>Status: {ride.status}</p>
                                    </div>
                                    {ride.status === "active" && (
                                        <div className="trip-actions">
                                            <button type="button" className="cancel-btn" onClick={() => updateTrip(ride.id, "cancelled")}>Cancel</button>
                                            <button type="button" className="complete-btn" onClick={() => updateTrip(ride.id, "completed")}>Complete</button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </section>
            <p style={{ color: "#94a3b8", fontSize: "12px", marginTop: "14px" }}>
                Demo mode: trips are stored in this browser only. No backend is used.
            </p>
        </div>
    );
}

export default Trips;