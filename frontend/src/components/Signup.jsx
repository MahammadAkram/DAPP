// src/components/Signup.js
import React, { useState } from "react";

function Signup({ onLogin }) {
  const [username, setUsername] = useState("");
  const [role, setRole] = useState("citizen");
  const [status, setStatus] = useState("");

  const handleSignup = async () => {
    if (!username) {
      setStatus("❌ Please enter a username");
      return;
    }

    if (!window.ethereum) {
      setStatus("❌ MetaMask not found");
      return;
    }

    try {
      // 1. Connect wallet
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
      const address = accounts[0];

      // 2. Call backend to register
      const res = await fetch("http://localhost:3000/users/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address, username, role })
      });

      const data = await res.json();

      if (data.error) {
        setStatus(`❌ ${data.error}`);
        return;
      }

      setStatus("✅ Signup successful!");
      onLogin(address, data.user);
    } catch (err) {
      console.error(err);
      setStatus("❌ Failed to signup");
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: "50px auto", padding: 20, border: "1px solid #ccc", borderRadius: 10 }}>
      <h2>Signup</h2>
      <input
        type="text"
        placeholder="Username"
        value={username}
        onChange={e => setUsername(e.target.value)}
        style={{ width: "100%", marginBottom: 10, padding: 8 }}
      />
      <select value={role} onChange={e => setRole(e.target.value)} style={{ width: "100%", marginBottom: 10, padding: 8 }}>
        <option value="citizen">Citizen</option>
        <option value="registrar">Registrar</option>
        <option value="surveyor">Surveyor</option>
        <option value="bank">Bank</option>
        <option value="auditor">Auditor</option>
      </select>
      <button onClick={handleSignup} style={{ width: "100%", padding: 10 }}>Signup & Connect Wallet</button>
      <p>{status}</p>
    </div>
  );
}

export default Signup;
