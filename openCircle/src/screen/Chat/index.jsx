import React, { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";
import { FiSend, FiUser, FiUsers, FiMessageSquare } from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../services/api";
import "./Chat.css";

const SOCKET_SERVER_URL = "http://localhost:5000";

const Chat = () => {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  
  // Tab: 'direct' (1-to-1) or 'community' (Group)
  const [activeTab, setActiveTab] = useState("direct");

  // Users for 1-to-1 chat & Communities for Group chat
  const [chatUsers, setChatUsers] = useState([]);
  const [communities, setCommunities] = useState([]);
  const [onlineUserIds, setOnlineUserIds] = useState([]);

  // Active Selected Target
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedCommunity, setSelectedCommunity] = useState(null);

  // Chat Data & Typing
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [typingUser, setTypingUser] = useState("");

  const messagesEndRef = useRef(null);

  // 1. Initialize Socket.IO connection
  useEffect(() => {
    const newSocket = io(SOCKET_SERVER_URL, {
      withCredentials: true,
    });

    setSocket(newSocket);

    if (user?.id || user?._id) {
      const currentUserId = (user.id || user._id).toString();
      newSocket.emit("user_connected", currentUserId);
    }

    // Listen for online users
    newSocket.on("online_users", (userList) => {
      setOnlineUserIds(userList);
    });

    // Listen for incoming messages
    newSocket.on("receive_message", (message) => {
      setMessages((prevMessages) => [...prevMessages, message]);
    });

    // Typing listener
    newSocket.on("user_typing", ({ username }) => {
      setTypingUser(username);
    });

    newSocket.on("user_stop_typing", () => {
      setTypingUser("");
    });

    return () => {
      newSocket.disconnect();
    };
  }, [user]);

  // 2. Fetch Chat Users & Communities
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const usersData = await api.getChatUsers();
        if (usersData?.users) {
          setChatUsers(usersData.users);
          if (usersData.users.length > 0) {
            setSelectedUser(usersData.users[0]);
          }
        }

        const commsData = await api.getCommunities();
        if (Array.isArray(commsData)) {
          setCommunities(commsData);
        }
      } catch (err) {
        console.error("Error loading chat directory:", err);
      }
    };

    loadInitialData();
  }, []);

  // 3. Load Message History & Join Socket Room when selection changes
  useEffect(() => {
    if (!socket) return;

    const loadMessageHistory = async () => {
      try {
        let roomId = "";
        let chatType = activeTab;

        if (activeTab === "direct" && selectedUser) {
          const currentUserId = user.id || user._id;
          const targetUserId = selectedUser._id || selectedUser.id;
          // Create unique room ID for pair of users
          roomId = [currentUserId, targetUserId].sort().join("_");

          const res = await api.getChatMessages("direct", targetUserId, null);
          setMessages(res.messages || []);
        } else if (activeTab === "community" && selectedCommunity) {
          roomId = `comm_${selectedCommunity.name.toLowerCase()}`;

          const res = await api.getChatMessages("community", null, selectedCommunity.name);
          setMessages(res.messages || []);
        }

        if (roomId) {
          socket.emit("join_room", roomId);
        }
      } catch (error) {
        console.error("Failed to load message history:", error);
      }
    };

    loadMessageHistory();
  }, [activeTab, selectedUser, selectedCommunity, socket, user]);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Handle Input Typing
  const handleInputChange = (e) => {
    setInputText(e.target.value);

    if (!socket) return;
    const roomId = getRoomId();

    if (e.target.value.trim() !== "") {
      socket.emit("typing", { roomId, username: user?.username });
    } else {
      socket.emit("stop_typing", { roomId });
    }
  };

  // Helper to compute room ID
  const getRoomId = () => {
    const currentUserId = user.id || user._id;
    if (activeTab === "direct" && selectedUser) {
      const targetUserId = selectedUser._id || selectedUser.id;
      return [currentUserId, targetUserId].sort().join("_");
    } else if (activeTab === "community" && selectedCommunity) {
      return `comm_${selectedCommunity.name.toLowerCase()}`;
    }
    return "";
  };

  // Send Message Handler
  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputText.trim() || !socket) return;

    const currentUserId = user.id || user._id;
    const roomId = getRoomId();

    const messageData = {
      senderId: currentUserId,
      senderUsername: user.username || "User",
      senderAvatar: user.avatar || "",
      recipientId: activeTab === "direct" ? (selectedUser?._id || selectedUser?.id) : null,
      communityName: activeTab === "community" ? selectedCommunity?.name : null,
      chatType: activeTab,
      content: inputText.trim(),
      roomId,
    };

    socket.emit("send_message", messageData);
    socket.emit("stop_typing", { roomId });
    setInputText("");
  };

  return (
    <div className="chat-container">
      {/* Sidebar Directory */}
      <div className="chat-sidebar">
        <div className="chat-sidebar-header">
          <h5 className="fw-bold mb-0">OpenCircle Chat</h5>
        </div>

        {/* Mode Selector Tabs */}
        <div className="chat-tabs">
          <button
            className={`chat-tab-btn ${activeTab === "direct" ? "active" : ""}`}
            onClick={() => setActiveTab("direct")}
          >
            <FiUser className="me-1" /> Direct
          </button>
          <button
            className={`chat-tab-btn ${activeTab === "community" ? "active" : ""}`}
            onClick={() => setActiveTab("community")}
          >
            <FiUsers className="me-1" /> Communities
          </button>
        </div>

        {/* Directory List */}
        <div className="chat-list">
          {activeTab === "direct" ? (
            chatUsers.length === 0 ? (
              <p className="text-muted small p-3 text-center">No other users registered yet.</p>
            ) : (
              chatUsers.map((u) => {
                const userId = u._id || u.id;
                const isOnline = onlineUserIds.some((id) => String(id) === String(userId));
                const isSelected = selectedUser && String(selectedUser._id || selectedUser.id) === String(userId);

                return (
                  <div
                    key={userId}
                    className={`chat-user-item ${isSelected ? "active" : ""}`}
                    onClick={() => setSelectedUser(u)}
                  >
                    <div className="chat-avatar-wrapper">
                      <img
                        src={u.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${u.username}`}
                        alt={u.username}
                        style={{ width: "36px", height: "36px", borderRadius: "50%" }}
                      />
                      {isOnline && <span className="online-indicator"></span>}
                    </div>
                    <div className="chat-user-info ms-2">
                      <div className="fw-bold small">u/{u.username}</div>
                      <small className="text-muted">{isOnline ? "Online" : "Offline"}</small>
                    </div>
                  </div>
                );
              })
            )
          ) : (
            communities.length === 0 ? (
              <p className="text-muted small p-3 text-center">No communities found.</p>
            ) : (
              communities.map((c) => {
                const isSelected = selectedCommunity && selectedCommunity.name === c.name;
                return (
                  <div
                    key={c.name}
                    className={`chat-user-item ${isSelected ? "active" : ""}`}
                    onClick={() => setSelectedCommunity(c)}
                  >
                    <div className="chat-avatar-wrapper">
                      <div
                        style={{
                          width: "36px",
                          height: "36px",
                          borderRadius: "50%",
                          background: "#5b5fee",
                          color: "#fff",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontWeight: "bold",
                        }}
                      >
                        {c.name.charAt(0).toUpperCase()}
                      </div>
                    </div>
                    <div className="chat-user-info ms-2">
                      <div className="fw-bold small">r/{c.name}</div>
                      <small className="text-muted">{c.membersCount || 1} members</small>
                    </div>
                  </div>
                );
              })
            )
          )}
        </div>
      </div>

      {/* Main Chat Window */}
      <div className="chat-main">
        {/* Chat Header */}
        <div className="chat-header">
          {activeTab === "direct" && selectedUser ? (
            <div className="d-flex align-items-center gap-2">
              <img
                src={selectedUser.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${selectedUser.username}`}
                alt="avatar"
                style={{ width: "32px", height: "32px", borderRadius: "50%" }}
              />
              <div>
                <h6 className="mb-0 fw-bold">u/{selectedUser.username}</h6>
                <small className="text-muted">
                  {onlineUserIds.includes(selectedUser._id || selectedUser.id) ? "Online now" : "Offline"}
                </small>
              </div>
            </div>
          ) : activeTab === "community" && selectedCommunity ? (
            <div className="d-flex align-items-center gap-2">
              <div
                style={{
                  width: "32px",
                  height: "32px",
                  borderRadius: "50%",
                  background: "#5b5fee",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: "bold",
                }}
              >
                {selectedCommunity.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h6 className="mb-0 fw-bold">r/{selectedCommunity.name} Chat Room</h6>
                <small className="text-muted">{selectedCommunity.membersCount || 1} members</small>
              </div>
            </div>
          ) : (
            <h6 className="mb-0 text-muted">Select a chat to start messaging</h6>
          )}
        </div>

        {/* Messages Feed */}
        <div className="chat-messages">
          {messages.length === 0 ? (
            <div className="text-center text-muted my-auto">
              <FiMessageSquare size={36} className="mb-2" />
              <p>No messages yet. Send a greeting to start the conversation!</p>
            </div>
          ) : (
            messages.map((msg, index) => {
              const currentUserId = user?.id || user?._id;
              const isOutgoing = String(msg.sender) === String(currentUserId);
              const formattedTime = new Date(msg.createdAt || Date.now()).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              });

              return (
                <div
                  key={msg._id || index}
                  className={`message-wrapper ${isOutgoing ? "outgoing" : "incoming"}`}
                >
                  {!isOutgoing && <span className="message-sender">u/{msg.senderUsername}</span>}
                  <div className="message-bubble">{msg.content}</div>
                  <span className="message-time">{formattedTime}</span>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Typing indicator */}
        {typingUser && <div className="typing-indicator">{typingUser} is typing...</div>}

        {/* Message Input Form */}
        <form className="chat-input-area" onSubmit={handleSendMessage}>
          <input
            type="text"
            className="chat-input"
            placeholder="Type a message..."
            value={inputText}
            onChange={handleInputChange}
          />
          <button type="submit" className="send-btn" disabled={!inputText.trim()}>
            <FiSend size={16} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default Chat;
