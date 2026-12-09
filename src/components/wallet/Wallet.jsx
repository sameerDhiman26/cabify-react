
import { useEffect, useState } from "react";
import "./wallet.css";

const API_URL = "http://localhost:8080/api/users";

const money = value =>
    Number(value || 0).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

function Wallet() {
    const [user, setUser] = useState(null);
    const [balance, setBalance] = useState(0);
    const [amount, setAmount] = useState("");
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    useEffect(() => {
        let active = true;

        async function loadWallet() {
            try {
                const currentUser = JSON.parse(
                    localStorage.getItem("currentUser") || "null"
                );

                if (!currentUser?.id) {
                    throw new Error("Please log in to access your wallet.");
                }

                if (active) setUser(currentUser);

                const response = await fetch(
                    `${API_URL}/${currentUser.id}/wallet`
                );

                const data = await response.json();

                // if (!response.ok) {
                //     throw new Error(data.message || "Unable to load wallet.");
                // }

                const savedBalance = localStorage.getItem(
                    `cabifyWalletBalance_${currentUser.id}`
                );

                if (active) {
                    setBalance(
                        savedBalance !== null
                            ? Number(savedBalance)
                            : Number(data.balance || 0)
                    );
                }

                const savedTransactions = JSON.parse(
                    localStorage.getItem(
                        `cabifyWalletTransactions_${currentUser.id}`
                    ) || "[]"
                );

                if (active && Array.isArray(savedTransactions)) {
                    setTransactions(savedTransactions);
                }

            } catch (err) {
                if (active) {
                    setError(err.message || "Unable to connect to the server.");
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        loadWallet();

        return () => {
            active = false;
        };
    }, []);

    function addMoney(event) {
        event.preventDefault();

        setError("");
        setMessage("");

        const value = Number(amount);

        if (!user?.id) {
            return setError("Please log in again to add money.");
        }

        if (
            !Number.isFinite(value) ||
            value <= 0 ||
            value > 100000 ||
            !/^\d+(\.\d{1,2})?$/.test(amount.trim())
        ) {
            return setError(
                "Enter a valid amount up to ₹1,00,000 (maximum 2 decimal places)."
            );
        }

        // Update balance only in the frontend
        setBalance(previousBalance => {
            const updatedBalance = previousBalance + value;

            localStorage.setItem(
                `cabifyWalletBalance_${user.id}`,
                String(updatedBalance)
            );

            return updatedBalance;
        });

        // Create Add Money transaction
        const transaction = {
            id: `${Date.now()}`,
            title: "Add Money",
            description: new Date().toLocaleString("en-IN"),
            amount: value,
            type: "income"
        };

        setTransactions(previousTransactions => {
            const updatedTransactions = [
                transaction,
                ...previousTransactions
            ];

            localStorage.setItem(
                `cabifyWalletTransactions_${user.id}`,
                JSON.stringify(updatedTransactions)
            );

            return updatedTransactions;
        });

        setAmount("");
        setMessage("Money added successfully!");
    }

    return (
        <div className="walletPage">

            <div className="wallet-header">
                <h1>Wallet</h1>
                <p>
                    Manage your balance for upcoming Cabify ride payments.
                </p>
            </div>

            {loading ? (
                <p className="wallet-feedback">Loading wallet...</p>
            ) : (
                <>
                    <div className="wallet-balance-card">
                        <div>
                            <p>Available Balance</p>
                            <h1>₹{money(balance)}</h1>
                            <small>Saved to your Cabify profile</small>
                        </div>

                        <div className="wallet-big-icon">
                            <i className="fa-solid fa-wallet"></i>
                        </div>
                    </div>

                    <div className="wallet-add-card">
                        <div>
                            <h2>Add money</h2>
                            <p>
                                Demo recharge only. No payment gateway or
                                real payment is used.
                            </p>
                        </div>

                        <form
                            onSubmit={addMoney}
                            className="wallet-add-form"
                        >
                            <label htmlFor="walletAmount">
                                Amount (₹)
                            </label>

                            <input
                                id="walletAmount"
                                type="number"
                                min="0.01"
                                max="100000"
                                step="0.01"
                                placeholder="Enter amount"
                                value={amount}
                                onChange={e => setAmount(e.target.value)}
                                required
                            />

                            <button type="submit">
                                <i className="fa-solid fa-plus"></i>
                                {" "}Add Money
                            </button>
                        </form>

                        {error && (
                            <p className="wallet-error" role="alert">
                                {error}
                            </p>
                        )}

                        {message && (
                            <p className="wallet-success" role="status">
                                {message}
                            </p>
                        )}
                    </div>

                    <div className="transaction-box" id="transactionBox">
                        <h2>Recent Transactions</h2>

                        {transactions.length === 0 ? (
                            <p className="wallet-no-transactions">
                                No wallet recharges yet.
                            </p>
                        ) : (
                            transactions.map(transaction => (
                                <div
                                    className="transaction"
                                    key={transaction.id}
                                >
                                    <div className="transaction-icon">
                                        <i className="fa-solid fa-plus"></i>
                                    </div>

                                    <div className="transaction-info">
                                        <h3>{transaction.title}</h3>
                                        <p>{transaction.description}</p>
                                    </div>

                                    <span className="income">
                                        + ₹{money(transaction.amount)}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                </>
            )}

        </div>
    );
}

export default Wallet;
