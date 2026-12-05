import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Auth from  "./auth/Auth";
import Dashboard from "./components/dashboard/Dashboard";
import Home from "./components/home/Home";
import FindRide from "./components/findRide/FindRide";
import OfferRide from "./components/offerRide/OfferRide";
import Trips from "./components/myTrips/Trips";
import Wallet from "./components/wallet/Wallet";
import Messages from "./components/messages/Messages";
import Settings from "./components/settings/Settings";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                    <Route path="/" element={<Auth />} />
                <Route path="/" element={<Navigate to="/dashboard/mytrips" replace />} />
                <Route path="/dashboard" element={<Dashboard />}>
                    <Route index element={<Navigate to="mytrips" replace />} />
                    <Route path="home" element={<Home />} />
                    <Route path="findride" element={<FindRide />} />
                    <Route path="offerride" element={<OfferRide />} />
                    <Route path="mytrips" element={<Trips />} />
                    <Route path="wallet" element={<Wallet />} />
                    <Route path="messages" element={<Messages />} />
                    <Route path="settings" element={<Settings />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}

export default App;