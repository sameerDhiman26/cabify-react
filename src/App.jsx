import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Auth from "./auth/Auth";
import Dashboard from "./components/dashboard/Dashboard";
import Home from "./components/home/Home";
import FindRide from "./components/findRide/FindRide";

function App() {

    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Auth />} />
                <Route path="/dashboard" element={<Dashboard />}>
                    <Route index element={<Navigate to="home" replace />} />
                    <Route path="home" element={<Home />} />
                    <Route path="findride" element={<FindRide />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );


}


export default App;
