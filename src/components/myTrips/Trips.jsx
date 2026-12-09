import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./trips.css";

const API_URL = "http://localhost:8080/api/bookings";
const FILTERS = [
    { value: "UPCOMING", label: "Upcoming" },
    { value: "COMPLETED", label: "Completed" },
    { value: "CANCELLED", label: "Cancelled" }
];

function formatDate(value) {
    if (!value) return "—";
    const date = new Date(`${value}T00:00:00`);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("en-IN", {
        day: "numeric", month: "short", year: "numeric"
    });
}

function formatTime(value) {
    if (!value) return "—";
    const [hours, minutes] = value.split(":");
    const date = new Date();
    date.setHours(Number(hours), Number(minutes), 0, 0);
    return date.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
}

function Trips() {
    const navigate = useNavigate();
    const [trips, setTrips] = useState([]);
    const [status, setStatus] = useState("UPCOMING");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;
        async function loadTrips() {
            try {
                const user = JSON.parse(localStorage.getItem("currentUser") || "null");
                if (!user?.id) throw new Error("Please log in to view your booked trips.");
                const response = await fetch(`${API_URL}/user/${user.id}`);
                const data = await response.json().catch(() => []);
                if (!response.ok) throw new Error(data.message || "Unable to fetch your trips.");
                if (active) setTrips(Array.isArray(data) ? data : []);
            } catch (err) {
                if (active) setError(err.message || "Unable to connect to the server.");
            } finally {
                if (active) setLoading(false);
            }
        }
        loadTrips();
        return () => { active = false; };
    }, []);

    const filteredTrips = useMemo(() => trips.filter(trip =>
        String(trip.status || "").toUpperCase() === status
    ), [trips, status]);

    return (
        <div className="tripPage">
            <section className="top-main">
                <div className="top-header">
                    <h2>My Trips</h2>
                    <p>Your booked rides and travel history</p>
                </div>
                <button className="offer-link" onClick={() => navigate("/dashboard/findride")}>
                    Find a Ride
                </button>
            </section>

            <section className="filter-section" aria-label="Filter trips by status">
                {FILTERS.map(item => (
                    <button key={item.value} type="button"
                        className={`filter-btn ${status === item.value ? "active" : ""}`}
                        onClick={() => setStatus(item.value)}>
                        {item.label} ({trips.filter(t => String(t.status || "").toUpperCase() === item.value).length})
                    </button>
                ))}
            </section>

            <section className="booking-box">
                <div id="ridesList" className="empty-box">
                    {loading ? <p>Loading your trips...</p> : error ? (
                        <p className="trips-error">{error}</p>
                    ) : filteredTrips.length === 0 ? (
                        <div className="trips-empty">
                            <i className="fa-solid fa-car-side"></i>
                            <p>No {status.toLowerCase()} trips found.</p>
                            {status === "UPCOMING" && <button className="offer-link" onClick={() => navigate("/dashboard/findride")}>Browse available rides</button>}
                        </div>
                    ) : (
                        <div className="rides-list">
                            {filteredTrips.map(trip => (
                                <article className="trip-card" key={trip.id}>
                                    <div className="trip-card-heading">
                                        <div className="trip-route">
                                            <h3>{trip.from || "—"} <i className="fa-solid fa-arrow-right"></i> {trip.to || "—"}</h3>
                                            <p>Booking #{trip.id}</p>
                                        </div>
                                        <span className={`trip-status status-${String(trip.status).toLowerCase()}`}>{trip.status}</span>
                                    </div>
                                    <div className="trip-details">
                                        <p><i className="fa-regular fa-calendar"></i> {formatDate(trip.date)}</p>
                                        <p><i className="fa-regular fa-clock"></i> {formatTime(trip.time)}</p>
                                        <p><i className="fa-solid fa-users"></i> {trip.passengers} passenger{trip.passengers === 1 ? "" : "s"}</p>
                                        <p><i className="fa-solid fa-user"></i> Driver: {trip.driver || "Not provided"}</p>
                                        <p><i className="fa-solid fa-car"></i> {trip.car || "Vehicle details unavailable"}</p>
                                    </div>
                                    <div className="trip-fare">
                                        <span>Fare {trip.passengers > 1 ? "(total)" : ""}</span>
                                        <strong>₹{Number(trip.totalFare ?? trip.price ?? 0).toLocaleString("en-IN")}</strong>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}

export default Trips;
