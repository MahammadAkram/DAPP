// src/App.js
import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "./components/Dashboard";
import Signup from "./components/Signup";
import Login from "./components/Login";

function App() {
  const [walletAddress, setWalletAddress] = useState(localStorage.getItem("walletAddress"));
  const [userInfo, setUserInfo] = useState(JSON.parse(localStorage.getItem("userInfo") || "{}"));

  const handleLogin = (address, info) => {
    localStorage.setItem("walletAddress", address);
    localStorage.setItem("userInfo", JSON.stringify(info));
    setWalletAddress(address);
    setUserInfo(info);
  };

  const handleLogout = () => {
    localStorage.removeItem("walletAddress");
    localStorage.removeItem("userInfo");
    setWalletAddress(null);
    setUserInfo({});
  };

  return (
    <Router>
      <Routes>
        {!walletAddress ? (
          <>
            <Route path="/signup" element={<Signup onLogin={handleLogin} />} />
            <Route path="/login" element={<Login onLogin={handleLogin} />} />
            <Route path="*" element={<Navigate to="/login" />} />
          </>
        ) : (
          <>
            <Route path="/" element={<Dashboard onLogout={handleLogout} userInfo={userInfo} />} />
            <Route path="*" element={<Navigate to="/" />} />
          </>
        )}
      </Routes>
    </Router>
  );
}

export default App;
