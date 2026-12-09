import { NavLink } from "react-router-dom";
import "./SideBar.css";
import { useNavigate } from "react-router-dom";

function SideBar() {

    const navigate = useNavigate();

    function handleLogout(){
        localStorage.removeItem("currentUser");
        navigate("/");
    }
    return (
        <div className="sidebar">
            <div className="logo">
                <i className="fa-solid fa-car"></i>
                <h2>Cabify</h2>
            </div>

            <ul>
                <li>
                    <NavLink
                        to="/dashboard/home"
                        className={({ isActive }) => (isActive ? "active" : "")}
                    >
                        <i className="fa-solid fa-house"></i>
                        Home
                    </NavLink>
                </li>

                <li>
                    <NavLink
                        to="/dashboard/findride"
                        className={({ isActive }) => (isActive ? "active" : "")}
                    >
                        <i className="fa-solid fa-location-dot"></i>
                        Find Ride
                    </NavLink>
                </li>

                <li>
                    <NavLink
                        to="/dashboard/offerride"
                        className={({ isActive }) => (isActive ? "active" : "")}
                    >
                        <i className="fa-solid fa-car-side"></i>
                        Offer Ride
                    </NavLink>
                </li>
                <li> 
                    <NavLink 
                    to="/dashboard/mytrips"
                        className={({ isActive }) => (isActive ? "active" : "")}>
                    <i className="fa-solid fa-road"></i>
                    My Trips
                    </NavLink>
                </li>

                <li>
                    <NavLink 
                    to="/dashboard/messages"
                        className={({ isActive }) => (isActive ? "active" : "")}>
                    <i className="fa-solid fa-message"></i>
                    Messages
                    </NavLink>
                </li>

                <li> <NavLink 
                    to="/dashboard/wallet"
                        className={({ isActive }) => (isActive ? "active" : "")}>
                    <i className="fa-solid fa-wallet"></i>
                    Wallet
                    </NavLink>
                </li>

                <li>
                    <NavLink 
                    to="/dashboard/settings"
                        className={({ isActive }) => (isActive ? "active" : "")}>
                    <i className="fa-solid fa-gear"></i>
                    Settings
                    </NavLink>
                </li>

                <li  onClick={handleLogout}>
                    <NavLink
                        to="/dashboard/logout"
                        className={({ isActive }) => (isActive ? "active" : "")}
                    >
                    <i className="fa-solid fa-right-from-bracket"></i>
                    Logout
                    </NavLink>
                </li>
            </ul>
        </div>
    );
}

export default SideBar;
