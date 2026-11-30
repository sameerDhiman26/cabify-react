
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

    // Fetch data from db.json
    useEffect(() => {

        async function getRides() {

            try {
                const response = await fetch("http://localhost:3000/rides");

                const data = await response.json();

                console.log("Fetched Rides:", data);

                setRides(data);
                setResults(data);

            } catch (error) {
                console.log("Error fetching rides:", error);
            }
        }

        getRides();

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

                            </article>

                        ))

                    )}

                </div>
            </div>

        </div>
    );
}

export default FindRide;
