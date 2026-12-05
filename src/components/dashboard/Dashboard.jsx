import SideBar from "../sidebar/SideBar";
import { Outlet } from "react-router-dom";
import "./Dashboard.css";

function Dashboard() {



    return (
        <>
                    
            <div className="dashboard">
                <SideBar />
                <main className="main-content">
                    <Outlet/>
                </main>
            </div>
            

        </>
    )
}
export default Dashboard;