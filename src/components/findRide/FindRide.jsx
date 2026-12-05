
import { useEffect, useState } from "react";
import "./FindRide.css";

function formatDate(dateString) {
    const date = new Date(dateString + "T00:00:00");

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short"
    });
}

function FindRide() {

    const [rides, setRides] = useState([]);
    const [results, setResults] = useState([]);

    const [from, setFrom] = useState("");
    const [to, setTo] = useState("");
    const [date, setDate] = useState("");
    const [time, setTime] = useState("");
    const [passengers, setPassengers] = useState("1");

    const [selectedRide, setSelectedRide] = useState(null);
    const [seatCount, setSeatCount] = useState(1);
    const [booking, setBooking] = useState(false);
    const [message, setMessage] = useState("");
    const [bookingError, setBookingError] = useState("");
    const [bookedIds, setBookedIds] = useState([]);
    const [loadError, setLoadError] = useState("");

    function openBooking(ride) {
        setSelectedRide(ride);
        setSeatCount(1);
        setBookingError("");
        setMessage("");
    }

    async function confirmBooking() {
        if (booking || !selectedRide || seatCount < 1 || seatCount > selectedRide.seats) return;
        setBooking(true);
        setBookingError("");
        try {
            const user = JSON.parse(localStorage.getItem("currentUser") || "null");
            if (!user?.id) throw new Error("Please log in to book a ride.");
            const response = await fetch("http://localhost:8080/api/bookings", {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId: user.id, rideId: selectedRide.id, passengers: seatCount })
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || "Booking failed. Please refresh and try again.");
            const update = list => list.map(r => r.id === data.rideId ? { ...r, seats: data.remainingSeats } : r).filter(r => r.seats > 0);
            setRides(update);
            setResults(list => update(list).filter(r => r.seats >= Number(passengers)));
            setBookedIds(ids => [...ids, data.rideId]);
            setSelectedRide(null);
            setMessage(`Ride booked successfully! ${data.passengers} seat(s), total ₹${data.totalFare}. Your booking is saved in My Trips.`);
        } catch (error) { setBookingError(error.message); }
        finally { setBooking(false); }
    }

    // Fetch bookable rides from MySQL via Spring Boot
    useEffect(() => {

        async function getRides() {

            try {
                const response = await fetch("http://localhost:8080/api/rides");

                if (!response.ok) throw new Error("Unable to load rides");
                const data = await response.json();

                console.log("Fetched Rides:", data);

                setRides(data);
                setResults(data);

            } catch (error) {
                setLoadError("Unable to load rides. Check that Spring Boot is running on port 8080.");
            }
        }

        getRides();
        try {
            const user = JSON.parse(localStorage.getItem("currentUser") || "null");
            if (user?.id) fetch(`http://localhost:8080/api/bookings/user/${user.id}`)
                .then(r => r.ok ? r.json() : [])
                .then(list => setBookedIds(list.filter(b => b.status === "UPCOMING").map(b => b.rideId)))
                .catch(() => {});
        } catch { /* login data unavailable */ }

    }, []);

    // Search functionality
    function handleSearch(event) {

        event.preventDefault();

        const filteredRides = rides.filter((ride) => {

            const matchesFrom = ride.from.toLowerCase()
                .includes(from.trim().toLowerCase());

            const matchesTo = ride.to.toLowerCase()
                .includes(to.trim().toLowerCase());

            const matchesDate = date === "" || ride.date === date;

            const matchesTime = time === "" || ride.time >= time;

            const matchesSeats = Number(ride.seats) >= Number(passengers);

            return (
                matchesFrom &&
                matchesTo &&
                matchesDate &&
                matchesTime &&
                matchesSeats
            );

        });

        setResults(filteredRides);
    }

    return (
        <div className="findRide">

            <div className="quote-container">
                <div className="quote-content">
                    <h1>
                        Find a ride that
                        <br />
                        <span className="glow">fits your journey.</span>
                    </h1>
                </div>
            </div>

            <form className="form-container" onSubmit={handleSearch}>

                <div className="heading">
                    <p>Search Rides</p>
                    <span>Where do you want to go?</span>
                </div>

                <div className="main-form">

                    <div className="main-input-box">
                        <label htmlFor="from" className="label-text">From</label>
                        <div className="input-box">
                            <i className="fa-solid fa-circle-dot"></i>
                            <input
                                type="text"
                                id="from"
                                placeholder="Enter starting place"
                                value={from}
                                onChange={(e) => setFrom(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="main-input-box">
                        <label htmlFor="to" className="label-text">To</label>
                        <div className="input-box">
                            <i className="fa-solid fa-location-dot"></i>
                            <input
                                type="text"
                                id="to"
                                placeholder="Enter destination"
                                value={to}
                                onChange={(e) => setTo(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="main-input-box">
                        <label htmlFor="date" className="label-text">Date</label>
                        <div className="input-box">
                            <i className="fa-regular fa-calendar"></i>
                            <input
                                type="date"
                                id="date"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="main-input-box">
                        <label htmlFor="time" className="label-text">Time</label>
                        <div className="input-box">
                            <i className="fa-regular fa-clock"></i>
                            <input
                                type="time"
                                id="time"
                                value={time}
                                onChange={(e) => setTime(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="main-input-box">
                        <label htmlFor="passengers" className="label-text">
                            Passengers
                        </label>

                        <div className="input-box">
                            <i className="fa-solid fa-user-group"></i>
                            <select
                                id="passengers"
                                className="passenger-select"
                                value={passengers}
                                onChange={(e) => setPassengers(e.target.value)}
                            >
                                <option value="1">1 passenger</option>
                                <option value="2">2 passengers</option>
                                <option value="3">3 passengers</option>
                                <option value="4">4 passengers</option>
                            </select>
                        </div>
                    </div>

                    <button type="submit" className="search-button">
                        <i className="fa-solid fa-magnifying-glass"></i>
                        Find Rides
                    </button>

                </div>
            </form>

            <div className="other-rides-container">

                {message && <p className="booking-success" role="status">{message}</p>}
                {loadError && <p role="alert">{loadError}</p>}
                <h2>Available Rides ({results.length})</h2>

                <div id="card-container" className="card-container">

                    {results.length === 0 ? (

                        <p className="no-rides">
                            No rides available.
                        </p>

                    ) : (

                        results.map((ride) => (

                            <article className="findride-card" key={ride.id}>

                                <div className="userDetails">

                                    <div className="userIcon-card">
                                        {ride.driver?.charAt(0)}
                                    </div>

                                    <div className="driver-info">
                                        <h3>{ride.driver}</h3>
                                        <p>{ride.car}</p>
                                    </div>

                                </div>

                                <div className="icon-card">
                                    <i className="fa-solid fa-circle-dot"></i>
                                    <p>{ride.from}</p>
                                </div>

                                <div className="icon-card">
                                    <i className="fa-solid fa-location-dot"></i>
                                    <p>{ride.to}</p>
                                </div>

                                <div className="divider"></div>

                                <div className="other-details-card">

                                    <div className="other-details">
                                        <i className="fa-regular fa-calendar"></i>
                                        <p>{formatDate(ride.date)}</p>
                                    </div>

                                    <div className="other-details">
                                        <i className="fa-regular fa-clock"></i>
                                        <p>{ride.time}</p>
                                    </div>

                                    <div className="other-details">
                                        <i className="fa-solid fa-user-group"></i>
                                        <p>
                                            {ride.seats} {ride.seats === 1 ? "seat" : "seats"}
                                        </p>
                                    </div>

                                </div>

                                <div className="bottom-card">

                                    <h3 className="ride-price">
                                        ₹{ride.price}
                                    </h3>

                                    <p>
                                        {ride.seats} {ride.seats === 1 ? "seat" : "seats"} left
                                    </p>

                                </div>

                                <button type="button" className="book-ride-button" disabled={bookedIds.includes(ride.id) || ride.seats < 1} onClick={() => openBooking(ride)}>
                                    {bookedIds.includes(ride.id) ? "Already booked" : "Book Ride"}
                                </button>
                            </article>

                        ))

                    )}

                </div>
            </div>

            {selectedRide && <div className="booking-overlay" onClick={() => !booking && setSelectedRide(null)}>
                <section className="booking-modal" role="dialog" aria-modal="true" aria-labelledby="booking-title" onClick={e => e.stopPropagation()} onKeyDown={e => { if (e.key === "Escape" && !booking) setSelectedRide(null); }}>
                    <div className="booking-header"><h2 id="booking-title">Book your ride</h2><button autoFocus type="button" aria-label="Close booking" disabled={booking} onClick={() => setSelectedRide(null)}>×</button></div>
                    <div className="booking-driver"><strong>{selectedRide.driver}</strong><span>{selectedRide.car}</span></div>
                    <dl className="booking-details">
                        <dt>From</dt><dd>{selectedRide.from}</dd>
                        <dt>To</dt><dd>{selectedRide.to}</dd>
                        <dt>Date</dt><dd>{selectedRide.date}</dd>
                        <dt>Time</dt><dd>{selectedRide.time}</dd>
                        <dt>Available seats</dt><dd>{selectedRide.seats}</dd>
                        <dt>Price per seat</dt><dd>₹{selectedRide.price}</dd>
                    </dl>
                    <label htmlFor="booking-seats">How many seats?</label>
                    <div className="booking-counter">
                        <button type="button" aria-label="Remove seat" disabled={booking || seatCount <= 1} onClick={() => setSeatCount(n => Math.max(1,n-1))}>−</button>
                        <output id="booking-seats" aria-live="polite">{seatCount}</output>
                        <button type="button" aria-label="Add seat" disabled={booking || seatCount >= selectedRide.seats} onClick={() => setSeatCount(n => Math.min(selectedRide.seats,n+1))}>+</button>
                    </div>
                    <div className="booking-total"><span>Total fare</span><strong>₹{(Number(selectedRide.price)*seatCount).toFixed(2)}</strong></div>
                    {bookingError && <p className="booking-error" role="alert">{bookingError}</p>}
                    <button type="button" className="book-ride-button" disabled={booking} onClick={confirmBooking}>{booking ? "Booking..." : "Confirm Booking"}</button>
                </section>
            </div>}
        </div>
    );
}

export default FindRide;
