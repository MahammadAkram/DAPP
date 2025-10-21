// src/components/Login.js
import React, { useState } from "react";

function Login({ onLogin }) {
  const [status, setStatus] = useState("");

  const handleLogin = async () => {
    if (!window.ethereum) {
      setStatus("❌ MetaMask not found");
      return;
    }

    try {
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
      const address = accounts[0];

      const res = await fetch(`http://localhost:3000/users/${address}`);
      const user = await res.json();

      if (!user.username) {
        setStatus("❌ User not registered. Please sign up first");
        return;
      }

      if (!user.approved) {
        setStatus("⏳ Awaiting registrar approval");
        return;
      }

      setStatus("✅ Login successful");
      onLogin(address, user);
    } catch (err) {
      console.error(err);
      setStatus("❌ Failed to login");
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: "50px auto", padding: 20, border: "1px solid #ccc", borderRadius: 10 }}>
      <h2>Login</h2>
      <button onClick={handleLogin} style={{ width: "100%", padding: 10 }}>Connect Wallet & Login</button>
      <p>{status}</p>
    </div>
  );
}

export default Login;
