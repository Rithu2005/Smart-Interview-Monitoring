import React, { useEffect, useRef, useState, useCallback } from 'react';
import axios from 'axios';
import * as faceapi from 'face-api.js';
import './App.css';

// Ngrok bypass header
axios.defaults.headers.common["ngrok-skip-browser-warning"] = "true";

const NGROK_URL = "https://cramp-jailer-goofy.ngrok-free.dev"; // UPDATE THIS

/**
 * LOGIN PAGE
 */
const LoginPage = ({ onLogin }) => {
  const [name, setName] = useState("");
  const [id, setId] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !id) return alert("Please fill in all fields");
    onLogin({ name, id });
  };

  return (
    <div className="login-screen">
      <div className="glass-card">
        <h1>SmartDesk <span>AI</span></h1>
        <p>Head-Priority Proctoring v5.0</p>
        <form onSubmit={handleSubmit}>
          <input type="text" placeholder="Candidate Name" value={name} onChange={(e) => setName(e.target.value)} />
          <input type="text" placeholder="Candidate ID" value={id} onChange={(e) => setId(e.target.value)} />
          <button type="submit">Start Interview</button>
        </form>
      </div>
    </div>
  );
};

/**
 * MONITORING PAGE
 */
const MonitoringPage = ({ candidate }) => {
  const videoRef = useRef(null);
  const [status, setStatus] = useState("FOCUSED");
  const [monitorMsg, setMonitorMsg] = useState("Face Detected");
  const [confidence, setConfidence] = useState(0);
  const [tabStatus, setTabStatus] = useState("ACTIVE");
  const [modelsLoaded, setModelsLoaded] = useState(false);
  
  // Timing & State Refs
  const eyeAwayStartTime = useRef(null);
  const lastStatus = useRef("FOCUSED");
  const requestRef = useRef();

  // Analytics Refs
  const focusTimeRef = useRef(0);
  const distractedTimeRef = useRef(0);
  const lastTimeRef = useRef(Date.now());
  const confidenceRef = useRef(0);

  useEffect(() => {
    const loadModels = async () => {
      const URL = 'https://justadudewhohacks.github.io/face-api.js/models';
      try {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(URL)
        ]);
        setModelsLoaded(true);
      } catch (err) { console.error("AI Load Error"); }
    };
    loadModels();
  }, []);

  useEffect(() => {
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) videoRef.current.srcObject = stream;
      } catch (err) { alert("Camera Error"); }
    };
    if (modelsLoaded) startCamera();
  }, [modelsLoaded]);

  useEffect(() => {
    const handleVisibility = () => setTabStatus(document.visibilityState === 'visible' ? "ACTIVE" : "INACTIVE");
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  // SYNC LOOP: Handles timing + API calls
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const delta = (now - lastTimeRef.current) / 1000;

      if (lastStatus.current === "FOCUSED") {
        focusTimeRef.current += delta;
      } else {
        distractedTimeRef.current += delta;
      }
      lastTimeRef.current = now;

      const total = focusTimeRef.current + distractedTimeRef.current;
      const productivity = total > 0 ? Math.round((focusTimeRef.current / total) * 100) : 0;

      const payload = {
        candidateName: candidate.name,
        candidateId: candidate.id,
        state: lastStatus.current,
        confidence: confidenceRef.current,
        focusTime: Math.round(focusTimeRef.current),
        distractedTime: Math.round(distractedTimeRef.current),
        productivity: productivity
      };

      console.log("SENDING:", payload);

      fetch(`${NGROK_URL}/ai-data`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true" 
        },
        body: JSON.stringify(payload)
      })
      .then(res => res.json())
      .catch(err => console.error("SYNC ERROR", err));

    }, 2000);

    return () => clearInterval(interval);
  }, [candidate]);

  const detect = useCallback(async () => {
    if (!videoRef.current || videoRef.current.readyState !== 4) {
      requestRef.current = requestAnimationFrame(detect);
      return;
    }

    const detections = await faceapi.detectAllFaces(
      videoRef.current,
      new faceapi.TinyFaceDetectorOptions({ inputSize: 160, scoreThreshold: 0.5 })
    ).withFaceLandmarks();

    const faceCount = detections.length;
    let nextStatus = "FOCUSED";
    let currentMsg = "Face Detected";

    if (faceCount !== 1) {
      nextStatus = "DISTRACTED";
      currentMsg = faceCount === 0 ? "No Face Detected" : "Multiple Faces Detected";
    } else {
      const det = detections[0];
      const landmarks = det.landmarks;
      const nose = landmarks.getNose();
      const leftEye = landmarks.getLeftEye();
      const rightEye = landmarks.getRightEye();
      const eyeDist = Math.abs(rightEye[0].x - leftEye[0].x);
      
      const headYaw = (nose[6].x - leftEye[0].x) / eyeDist * 100 - 50; 
      const headPitch = (nose[6].y - ((leftEye[0].y + rightEye[0].y) / 2)) / eyeDist * 100 - 40;

      const headStraight = Math.abs(headYaw) < 30 && Math.abs(headPitch) < 25;

      if (!headStraight) {
        nextStatus = "DISTRACTED";
        currentMsg = "Looking Away";
      } else {
        const eyeCenter = leftEye.reduce((s, p) => s + p.x, 0) / 6;
        const eyeMinX = Math.min(...leftEye.map(p => p.x));
        const eyeMaxX = Math.max(...leftEye.map(p => p.x));
        const eyeCenterX = (eyeCenter - eyeMinX) / (eyeMaxX - eyeMinX);
        const eyeState = (eyeCenterX > 0.35 && eyeCenterX < 0.65) ? "CENTER" : "AWAY";

        if (eyeState === "AWAY") {
          if (eyeAwayStartTime.current === null) eyeAwayStartTime.current = Date.now();
          if (Date.now() - eyeAwayStartTime.current > 1000) {
            nextStatus = "DISTRACTED";
            currentMsg = "Looking Away";
          } else {
            nextStatus = lastStatus.current;
          }
        } else {
          eyeAwayStartTime.current = null;
          nextStatus = "FOCUSED";
        }
      }
      confidenceRef.current = Math.round(det.detection.score * 100);
      setConfidence(confidenceRef.current);
    }

    if (tabStatus === "INACTIVE") {
      nextStatus = "DISTRACTED";
      currentMsg = "Tab Switched";
    }

    if (nextStatus !== lastStatus.current) {
      lastStatus.current = nextStatus;
      setStatus(nextStatus);
    }
    setMonitorMsg(nextStatus === "DISTRACTED" ? currentMsg : "Face Detected");

    requestRef.current = requestAnimationFrame(detect);
  }, [tabStatus]);

  useEffect(() => {
    if (modelsLoaded) requestRef.current = requestAnimationFrame(detect);
    return () => cancelAnimationFrame(requestRef.current);
  }, [modelsLoaded, detect]);

  return (
    <div className={`monitoring-screen ${status.toLowerCase()}`}>
      <div className="top-nav">
        <div className="candidate-tag">Candidate: <span>{candidate.name}</span></div>
        <div className={`status-pill ${status.toLowerCase()}`}>{status}</div>
      </div>
      <div className="camera-view">
        <div className="video-wrapper">
          <video ref={videoRef} autoPlay muted playsInline />
          <div className="overlay-badge">
             {status === 'FOCUSED' ? '● Face Detected' : '⚠️ ' + monitorMsg}
          </div>
        </div>
      </div>
      <div className="bottom-bar">
        <div className="stat">Score: <span className="blue">{confidence}%</span></div>
        <div className="stat">System: <span className="green">LIVE</span></div>
      </div>
    </div>
  );
};

function App() {
  const [candidate, setCandidate] = useState(null);
  return (
    <div className="app-container">
      {!candidate ? <LoginPage onLogin={(d) => setCandidate(d)} /> : <MonitoringPage candidate={candidate} />}
    </div>
  );
}

export default App;
