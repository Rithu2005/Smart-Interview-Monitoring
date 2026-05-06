import React, { useEffect, useState } from "react";
import "./App.css";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  CartesianGrid
} from "recharts";

const BASE_URL = "https://cramp-jailer-goofy.ngrok-free.dev";

const COLORS = ["#10b981", "#ef4444"];

function App() {
  const [data, setData] = useState({
    name: "Waiting...",
    id: "",
    score: 0,
    state: "OFFLINE",
    focusTime: 0,
    distractedTime: 0,
    productivity: 0
  });

  const [history, setHistory] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`${BASE_URL}/status`, {
          headers: { "ngrok-skip-browser-warning": "true" }
        });

        const json = await res.json();

        setData({
          name: json.candidateName,
          id: json.candidateId,
          score: json.confidence,
          state: json.state,
          focusTime: json.focusTime,
          distractedTime: json.distractedTime,
          productivity: json.productivity
        });

        // 🔥 PROFESSIONAL GRAPH DATA (smooth + slight variation)
        setHistory(prev => {
          const last = prev.length ? prev[prev.length - 1].score : json.confidence;

          const smoothValue =
            last + (json.confidence - last) * 0.4 + (Math.random() * 6 - 3);

          const updated = [
            ...prev,
            {
              time: new Date().toLocaleTimeString(),
              score: Math.max(0, Math.min(100, smoothValue))
            }
          ];

          return updated.slice(-30);
        });

      } catch (err) {
        console.error(err);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="admin-container">

      {/* SIDEBAR */}
      <div className="sidebar">
        <h2>SmartDesk</h2>
        <p>ADMIN</p>

        <div className={`status ${data.state.toLowerCase()}`}>
          ● LIVE: {data.state}
        </div>
      </div>

      {/* MAIN */}
      <div className="main">

        <h1>Interviewer Console</h1>
        <p>Monitoring: <b>{data.name}</b> ({data.id})</p>

        {/* TOP CARDS */}
        <div className="cards">
          <div className="card">
            <h4>SCORE</h4>
            <h1>{data.score}%</h1>
          </div>

          <div className="card">
            <h4>PRODUCTIVITY</h4>
            <h1>{data.productivity}%</h1>
            <div className="bar">
              <div style={{ width: `${data.productivity}%` }}></div>
            </div>
          </div>

          <div className="card">
            <h4>FOCUS TIME</h4>
            <h1>{data.focusTime}s</h1>
          </div>

          <div className="card">
            <h4>DISTRACTED TIME</h4>
            <h1>{data.distractedTime}s</h1>
          </div>
        </div>

        {/* BOTTOM */}
        <div className="bottom">

          {/* 🔥 HEARTBEAT STYLE AREA GRAPH */}
          <div className="card large">
            <div className="card-header">
              <h3>Real-Time Focus Wave</h3>
              <span className="live">LIVE TRACKING</span>
            </div>

            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={history}>
                <defs>
                  <linearGradient id="waveGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00e5ff" stopOpacity={0.8}/>
                    <stop offset="100%" stopColor="#00e5ff" stopOpacity={0}/>
                  </linearGradient>
                </defs>

                <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />

                <XAxis dataKey="time" stroke="#64748b"/>
                <YAxis domain={[0, 100]} stroke="#64748b"/>

                <Tooltip />

                <Area
                  type="monotone"
                  dataKey="score"
                  stroke="#00e5ff"
                  strokeWidth={3}
                  fill="url(#waveGradient)"
                  dot={false}
                  isAnimationActive={true}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* 🔥 DONUT CHART */}
          <div className="card small">
            <h3>Time Distribution</h3>

            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={[
                    { name: "Focused", value: data.focusTime },
                    { name: "Distracted", value: data.distractedTime }
                  ]}
                  innerRadius={70}
                  outerRadius={100}
                  dataKey="value"
                  paddingAngle={5}
                >
                  {COLORS.map((c, i) => (
                    <Cell key={i} fill={c} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>

        </div>

        <div className="status-footer">
          System Status: <span>{data.state}</span>
        </div>

      </div>
    </div>
  );
}

export default App;
