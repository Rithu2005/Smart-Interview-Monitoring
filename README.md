# SmartDesk AI Interview Monitoring System

SmartDesk is an AI-powered proctoring system that monitors candidates during interviews using computer vision and alerts interviewers via a dashboard and hardware indicators (LED/Buzzer).

## System Components
1. **Backend**: Spring Boot (Java) - In-memory data storage and status API.
2. **Candidate App**: React (JS) - Face detection and focus monitoring.
3. **Interviewer Dashboard**: React (JS) - Real-time metrics and status tracking.
4. **Hardware**: ESP8266 (NodeMCU) - Visual/Audible alerts for distractions.

---

## 🚀 Setup & Execution

### 1. BACKEND
```bash
cd backend
mvn clean install
mvn spring-boot:run
```
The backend runs on the configured ngrok tunnel.

### 2. NGROK (For Cross-Device Sync)
1. Install Ngrok and add your authtoken:
   ```bash
   ngrok config add-authtoken YOUR_TOKEN
   ```
2. Start the tunnel:
   ```bash
   ngrok http 8080
   ```
3. **Copy the HTTPS URL** (e.g., `https://abcd-123.ngrok-free.dev`). This is your `NGROK_URL`.

### 3. CANDIDATE APP
1. Open `candidate-app/src/App.js`.
2. Replace `const NGROK_URL = "..."` with your HTTPS URL.
3. Start the app:
   ```bash
   cd candidate-app
   npm install
   npm start
   ```

### 4. INTERVIEWER DASHBOARD
1. Open `interviewer-dashboard/src/App.js`.
2. Replace `const API_BASE = "..."` with your HTTPS URL.
3. Start the dashboard:
   ```bash
   cd interviewer-dashboard
   npm install
   npm start
   ```

### 5. HARDWARE (ESP8266)
1. Open `smartdesk_esp32/smartdesk_esp32.ino`.
2. Update `ssid`, `password`, and `NGROK_URL`.
3. Flash to your NodeMCU using Arduino IDE.

---

## 📡 API Endpoints (via Ngrok)
- `POST /monitor`: Receives candidate focus status.
- `GET /status`: Returns latest monitoring data for Dashboard.
- `GET /hardware-status`: Returns status specifically for ESP8266.

---

## ⚠️ Important Notes
- **Ngrok Warning**: The first time you visit any Ngrok URL in a browser, you must click **"Visit Site"** to bypass the browser warning, or the API calls will fail.
- **Polling**: Candidate data is sent every 2 seconds, and the Dashboard polls every 2 seconds.
