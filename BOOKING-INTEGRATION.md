# Booking integration

Run backend from `backend` with `DB_PASSWORD` set: `./mvnw.cmd spring-boot:run` (Windows: `.\mvnw.cmd spring-boot:run`). Run `npm install` and `npm run dev` from the project root. Login first. Find Ride now reads MySQL through GET /api/rides. The original Offer Ride page still writes to JSON Server; its owner must migrate it to MySQL before those offers are bookable. For local testing only, run backend/demo-booking-rides.sql once after Hibernate creates the tables.

POST http://localhost:8080/api/bookings with JSON `{ "userId": 1, "rideId": 3, "passengers": 2 }`. IDs must exist in MySQL. The backend locks the ride row, validates seats, saves the booking and reduces seats in one transaction. The response includes remainingSeats. A duplicate upcoming booking is rejected.

My Trips teammate: GET http://localhost:8080/api/bookings/user/{userId} returns an array of objects with id, userId, rideId, driver, car, from, to, date, time, passengers, price, totalFare, status, remainingSeats. Read userId from JSON.parse(localStorage.getItem('currentUser')).id. Fetch when the My Trips page mounts. No My Trips UI was changed. Existing Home API also reads the bookings table. Older bookings may have null totalFare.

The existing authentication is development-only: user IDs are supplied by the client and endpoints are public. Before deployment, derive identity from a verified session/token and restrict booking access. No payment or cancellation workflow is implemented. Hibernate ddl-auto=update adds the new fields; back up existing data before migration.
