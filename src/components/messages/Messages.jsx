import { useState } from "react";
import "./message.css";

function Messages() {

  const [messageInput, setMessageInput] = useState("");

  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hi, are you still coming at 8?",
      type: "received"
    },
    {
      id: 2,
      text: "Yes, I'll reach shortly.",
      type: "sent"
    },
    {
      id: 3,
      text: "Okay, thanks 👍",
      type: "received"
    }
  ]);

  function sendMessage() {

    let text = messageInput.trim();

    if (text === "") {
      return;
    }

    let newMessage = {
      id: Date.now(),
      text: text,
      type: "sent"
    };

    setMessages([...messages, newMessage]);

    setMessageInput("");
  }

  return (

    <div className="messagePage">

      <div className="message-header">
        <h1>Messages</h1>
        <p>Chat with riders and drivers.</p>
      </div>

      <div className="message-container">

        {/* LEFT SIDE */}

        <div className="conversation-list">

          <div className="conversation active-chat">

            <div className="avatar">R</div>

            <div className="conversation-info">
              <h3>Rahul Sharma</h3>
              <p>Are you still coming?</p>
            </div>

            <span>8:30 PM</span>

          </div>

          <div className="conversation">

            <div className="avatar">A</div>

            <div className="conversation-info">
              <h3>Ankit</h3>
              <p>Thanks for the ride!</p>
            </div>

            <span>Yesterday</span>

          </div>

        </div>


        {/* RIGHT SIDE */}

        <div className="chat-section">

          <div className="chat-header">

            <div className="avatar">R</div>

            <div>
              <h3>Rahul Sharma</h3>
              <p>Chandigarh → Delhi</p>
            </div>

          </div>


          {/* CHAT MESSAGES */}

          <div className="chat-messages">

            {messages.map((message) => (

              <div
                key={message.id}
                className={`message ${message.type}`}
              >
                {message.text}
              </div>

            ))}

          </div>


          {/* CHAT INPUT */}

          <div className="chat-input">

            <input
              type="text"
              placeholder="Type a message..."
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  sendMessage();
                }
              }}
            />

            <button onClick={sendMessage}>
              <i className="fa-solid fa-paper-plane"></i>
            </button>

          </div>

        </div>

      </div>

    </div>

  );
}

export default Messages;