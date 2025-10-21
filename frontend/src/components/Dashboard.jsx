// src/components/Dashboard.js
import React, { useEffect, useState } from "react";

function Dashboard({ userInfo, onLogout }) {
  const [lands, setLands] = useState([]);
  const [parcels, setParcels] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      const landsRes = await fetch("http://localhost:3000/lands");
      const parcelsRes = await fetch("http://localhost:3000/parcels");
      setLands(await landsRes.json());
      setParcels(await parcelsRes.json());
    };
    fetchData();
  }, []);

  return (
    <div style={{ padding: 30 }}>
      <h1>Dashboard</h1>
      <p>Logged in as: {userInfo.username} ({userInfo.role})</p>
      <p>Wallet: {localStorage.getItem("walletAddress")}</p>
      <button onClick={onLogout}>Logout</button>

      <h2 style={{ marginTop: 30 }}>Lands</h2>
      <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
        {lands.map((l) => (
          <div key={l.id} style={{ border: "1px solid #ccc", padding: 10, borderRadius: 10 }}>
            <p>ID: {l.id}</p>
            <p>Owner: {l.owner}</p>
            <p>Location: {l.location}</p>
            <p>Area: {l.area}</p>
            <p>For Sale: {l.isForSale ? "Yes" : "No"}</p>
          </div>
        ))}
      </div>

      <h2 style={{ marginTop: 30 }}>Parcels</h2>
      <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
        {parcels.map((p) => (
          <div key={p.parcelID} style={{ border: "1px solid #ccc", padding: 10, borderRadius: 10 }}>
            <p>Parcel ID: {p.parcelID}</p>
            <p>Owner: {p.owner}</p>
            <p>Area: {p.area}</p>
            <p>District: {p.district}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Dashboard;
