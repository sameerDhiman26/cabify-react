import React, { useState } from "react";
import './wallet.css';

function Wallet() {
    const [balance, setBalance] = useState(2450);

    const [transactions, setTransactions] = useState([
        {
            id: 1,
            title: "Chandigarh → Delhi",
            description: "Ride Payment · 12 Sep 2026",
            amount: 450,
            type: "expense",
            icon: "fa-car"
        },
        {
            id: 2,
            title: "Wallet Recharge",
            description: "Added money · 10 Sep 2026",
            amount: 1000,
            type: "income",
            icon: "fa-plus"
        },
        {
            id: 3,
            title: "Mohali → Patiala",
            description: "Ride Payment · 8 Sep 2026",
            amount: 320,
            type: "expense",
            icon: "fa-car"
        }
    ]);


    function addMoney() {

        let amount = Number(prompt("Enter amount to add:"));

        if (!Number.isFinite(amount) || amount <= 0) {
            alert("Please enter a valid amount.");
            return;
        }

        setBalance(prevBalance => prevBalance + amount);

        let newTransaction = {
            id: Date.now(),
            title: "Wallet Recharge",
            description: "Added money · Today",
            amount: amount,
            type: "income",
            icon: "fa-plus"
        };

        setTransactions(prevTransactions => [
            newTransaction,
            ...prevTransactions
        ]);

    }



    function sendMoney() {

        let amount = Number(prompt("Enter amount to send:"));

        if (!Number.isFinite(amount) || amount <= 0) {
            alert("Please enter a valid amount.");
            return;
        }

        if (amount > balance) {
            alert("Insufficient wallet balance!");
            return;
        }

        setBalance(prevBalance => prevBalance - amount);

        let newTransaction = {
            id: Date.now(),
            title: "Money Sent",
            description: "Wallet Transfer · Today",
            amount: amount,
            type: "expense",
            icon: "fa-paper-plane"
        };

        setTransactions(prevTransactions => [
            newTransaction,
            ...prevTransactions
        ]);

    }



    function showHistory() {

        document.getElementById("transactionBox")
            ?.scrollIntoView({ behavior: "smooth" });

    }


    return (

        <div className="walletPage">


            {/* WALLET HEADER */}

            <div className="wallet-header">

                <h1>Wallet</h1>

                <p>Manage your demo balance and ride transactions.</p>

            </div>


            {/* WALLET BALANCE */}

            <div className="wallet-balance-card">

                <div>

                    <p>Available Balance</p>

                    <h1>
                        ₹{balance.toLocaleString("en-IN")}
                    </h1>

                </div>


                <div className="wallet-big-icon">

                    <i className="fa-solid fa-wallet"></i>

                </div>

            </div>


            {/* WALLET ACTIONS */}

            <div className="wallet-actions">

                <button onClick={addMoney}>

                    <i className="fa-solid fa-plus"></i>

                    <span>Add Money</span>

                </button>


                <button onClick={sendMoney}>

                    <i className="fa-solid fa-paper-plane"></i>

                    <span>Send Money</span>

                </button>


                <button onClick={showHistory}>

                    <i className="fa-solid fa-clock-rotate-left"></i>

                    <span>History</span>

                </button>

            </div>


            {/* TRANSACTION HISTORY */}

            <div className="transaction-box" id="transactionBox">

                <h2>Recent Transactions</h2>


                {transactions.map((transaction) => (

                    <div className="transaction" key={transaction.id}>


                        <div className="transaction-icon">

                            <i className={`fa-solid ${transaction.icon}`}></i>

                        </div>


                        <div className="transaction-info">

                            <h3>{transaction.title}</h3>

                            <p>{transaction.description}</p>

                        </div>


                        <span className={transaction.type}>

                            {transaction.type === "income" ? "+" : "-"}
                            {" "}₹{transaction.amount.toLocaleString("en-IN")}

                        </span>


                    </div>

                ))}

            </div>


        </div>

    );

}

export default Wallet;