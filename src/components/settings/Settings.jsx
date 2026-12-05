import { useState } from "react";
import "./settings.css";

function getDemoUser() {
    try {
        const savedUser = JSON.parse(localStorage.getItem("currentUser"));
        if (savedUser) return savedUser;
    } catch {
        
    }

    const demoUser = {
        id: "demo-user",
        name: "Demo User",
        email: "demo@cabify.local",
        password: "123456"
    };
    localStorage.setItem("currentUser", JSON.stringify(demoUser));
    return demoUser;
}

function Settings() {
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    function changePassword(e) {
        e.preventDefault();

        const currentUser = getDemoUser();

        if (!currentPassword || !newPassword || !confirmPassword) {
            alert("Please fill all the fields.");
            return;
        }

        if (currentPassword !== currentUser.password) {
            alert("Current password is incorrect. Demo account password: 123456");
            return;
        }

        if (newPassword.length < 6) {
            alert("New password must contain at least 6 characters.");
            return;
        }

        if (newPassword !== confirmPassword) {
            alert("New password and confirm password do not match.");
            return;
        }

        const updatedUser = { ...currentUser, password: newPassword };
        localStorage.setItem("currentUser", JSON.stringify(updatedUser));

        alert("Password updated in this browser successfully.");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
    }

    return (
        <div className="settingsPage">
            <div className="settings-header">
                <h1>Settings</h1>
                <p>Manage your account preferences and security.</p>
            </div>

            <div className="settings-card">
                <div className="settings-title">
                    <div className="settings-icon">
                        <i className="fa-solid fa-shield-halved"></i>
                    </div>
                    <div>
                        <h2>Security</h2>
                        <p>Change your account password.</p>
                    </div>
                </div>

                <form id="passwordForm" onSubmit={changePassword}>
                    <div className="setting-input">
                        <label htmlFor="currentPassword">Current Password</label>
                        <input id="currentPassword" type="password" placeholder="Enter current password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
                    </div>

                    <div className="setting-input">
                        <label htmlFor="newPassword">New Password</label>
                        <input id="newPassword" type="password" placeholder="Enter new password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                    </div>

                    <div className="setting-input">
                        <label htmlFor="confirmPassword">Confirm New Password</label>
                        <input id="confirmPassword" type="password" placeholder="Confirm new password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
                    </div>

                    <button id="setting-form-btn" type="submit" className="change-password-btn">
                        Change Password
                    </button>
                </form>
            </div>

            <p style={{ color: "#94a3b8", fontSize: "12px", marginTop: "12px" }}>
                Demo mode: password is saved in this browser only. Default demo password: 123456.
            </p>
        </div>
    );
}

export default Settings;