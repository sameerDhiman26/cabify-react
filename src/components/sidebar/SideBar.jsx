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
                <li className="menu-item trip-btn">
                    <i className="fa-solid fa-road"></i>
                    My Trips
                </li>

                <li className="menu-item message-btn">
                    <i className="fa-solid fa-message"></i>
                    Messages
                </li>

                <li className="menu-item wallet-btn">
                    <i className="fa-solid fa-wallet"></i>
                    Wallet
                </li>

                <li className="menu-item settings-btn">
                    <i className="fa-solid fa-gear"></i>
                    Settings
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
