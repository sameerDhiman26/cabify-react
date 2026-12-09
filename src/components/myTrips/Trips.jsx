import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./trips.css";

const API_URL = "http://localhost:8080/api/bookings";
const FILTERS = [
    { value: "UPCOMING", label: "Pending" },
    { value: "ACCEPTED", label: "Accepted" },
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

function displayStatus(value) {
    return value === "UPCOMING" ? "PENDING" : value;
}

function Trips() {
    const navigate = useNavigate();
    const [trips, setTrips] = useState([]);
    const [requests, setRequests] = useState([]);
    const [status, setStatus] = useState("UPCOMING");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [requestError, setRequestError] = useState("");
    const [activeAction, setActiveAction] = useState("");
    const [view, setView] = useState("bookings");

    const loadTrips = useCallback(async () => {
        setLoading(true);
        setError("");
        setRequestError("");
        try {
            const user = JSON.parse(localStorage.getItem("currentUser") || "null");
            if (!user?.id) throw new Error("Please log in to view your trips.");

            const [passengerResponse, driverResponse] = await Promise.all([
                fetch(`${API_URL}/user/${user.id}`),
                fetch(`${API_URL}/driver/${user.id}`)
            ]);
            const passengerData = await passengerResponse.json().catch(() => []);
            const driverData = await driverResponse.json().catch(() => []);

            if (!passengerResponse.ok) {
                throw new Error(passengerData.message || "Unable to fetch your booked trips.");
            }
            if (!driverResponse.ok) {
                throw new Error(driverData.message || "Unable to fetch booking requests for your rides.");
            }

            setTrips(Array.isArray(passengerData) ? passengerData : []);
            setRequests(Array.isArray(driverData) ? driverData : []);
        } catch (err) {
            setError(err.message || "Unable to connect to the server.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadTrips();
    }, [loadTrips]);

    const filteredTrips = useMemo(() => trips.filter(trip =>
        String(trip.status || "").toUpperCase() === status
    ), [trips, status]);

    async function handleRequestAction(bookingId, action) {
        const user = JSON.parse(localStorage.getItem("currentUser") || "null");
        if (!user?.id) {
            setRequestError("Please log in again.");
            return;
        }
        const actionKey = `${bookingId}-${action}`;
        setActiveAction(actionKey);
        setRequestError("");
        try {
            const response = await fetch(`${API_URL}/${bookingId}/${action}?driverId=${user.id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" }
            });
            const data = await response.json().catch(() => ({}));
            if (!response.ok) throw new Error(data.message || `Unable to ${action} this booking.`);
            await loadTrips();
        } catch (err) {
            setRequestError(err.message || "Something went wrong. Please try again.");
        } finally {
            setActiveAction("");
        }
    }

    return (
        <div className="tripPage">
            <section className="top-main">
                <div className="top-header">
                    <h2>My Trips</h2>
                    <p>Your booked rides and requests for rides you offered</p>
                </div>
                <button className="offer-link" onClick={() => navigate("/dashboard/findride")}>
                    Find a Ride
                </button>
            </section>

            <section className="trips-view-tabs" aria-label="Choose trips view">
                <button type="button" className={view === "bookings" ? "selected" : ""} onClick={() => setView("bookings")}>
                    My Bookings ({trips.length})
                </button>
                <button type="button" className={view === "requests" ? "selected" : ""} onClick={() => setView("requests")}>
                    Ride Requests ({requests.length})
                </button>
            </section>

            {loading ? <section className="booking-box"><div className="empty-box"><p>Loading your trips...</p></div></section> : error ? (
                <section className="booking-box"><div className="empty-box"><p className="trips-error">{error}</p><button className="offer-link" onClick={loadTrips}>Try Again</button></div></section>
            ) : view === "bookings" ? (
                <>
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
                            {filteredTrips.length === 0 ? (
                                <div className="trips-empty">
                                    <i className="fa-solid fa-car-side"></i>
                                    <p>No {status.toLowerCase()} bookings found.</p>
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
                                                <span className={`trip-status status-${String(displayStatus(trip.status)).toLowerCase()}`}>{displayStatus(trip.status)}</span>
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
                </>
            ) : (
                <section className="booking-box">
                    {requestError && <p className="trips-error request-error" role="alert">{requestError}</p>}
                    <div className="empty-box">
                        {requests.length === 0 ? (
                            <div className="trips-empty">
                                <i className="fa-solid fa-car-side"></i>
                                <p>No one has booked your offered rides yet.</p>
                            </div>
                        ) : (
                            <div className="rides-list">
                                {requests.map(request => (
                                    <article className="trip-card" key={request.id}>
                                        <div className="trip-card-heading">
                                            <div className="trip-route">
                                                <h3>{request.from || "—"} <i className="fa-solid fa-arrow-right"></i> {request.to || "—"}</h3>
                                                <p>Booking #{request.id} · Your offered ride</p>
                                            </div>
                                            <span className={`trip-status status-${String(displayStatus(request.status)).toLowerCase()}`}>{displayStatus(request.status)}</span>
                                        </div>
                                        <div className="trip-details">
                                            <p><i className="fa-solid fa-user"></i> Passenger: {request.passengerName || "Cabify user"}</p>
                                            <p><i className="fa-regular fa-envelope"></i> {request.passengerEmail || "Email unavailable"}</p>
                                            <p><i className="fa-regular fa-calendar"></i> {formatDate(request.date)}</p>
                                            <p><i className="fa-regular fa-clock"></i> {formatTime(request.time)}</p>
                                            <p><i className="fa-solid fa-users"></i> {request.passengers} seat(s) requested</p>
                                        </div>
                                        <div className="trip-fare">
                                            <span>Booking total</span>
                                            <strong>₹{Number(request.totalFare ?? 0).toLocaleString("en-IN")}</strong>
                                        </div>
                                        {request.status === "UPCOMING" && (
                                            <div className="trip-actions owner-request-actions">
                                                <button type="button" className="accept-btn" disabled={!!activeAction} onClick={() => handleRequestAction(request.id, "accept")}>
                                                    {activeAction === `${request.id}-accept` ? "Accepting..." : "Accept"}
                                                </button>
                                                <button type="button" className="cancel-btn" disabled={!!activeAction} onClick={() => handleRequestAction(request.id, "cancel")}>
                                                    {activeAction === `${request.id}-cancel` ? "Cancelling..." : "Cancel"}
                                                </button>
                                            </div>
                                        )}
                                    </article>
                                ))}
                            </div>
                        )}
                    </div>
                </section>
            )}
        </div>
    );
}

export default Trips;