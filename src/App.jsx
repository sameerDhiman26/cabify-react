
import { BrowserRouter, Routes, Route } from "react-router-dom";
import OfferRide from "./components/offerRide/offerRide";
// import Auth from "./auth/Auth";
// import Dashboard from "./components/dashboard/Dashboard";

function App() {

    return (
        <BrowserRouter>
            <Routes>
                {/* <Route path="/" element={<Auth />} /> */}
                {/* <Route path="/dashboard" element={<Dashboard />} /> */}
                <Route path="/offerRide" element={<OfferRide/>} />

            </Routes>
        </BrowserRouter>
    );

} 


export default App;