# 🌊 AquaGrid Nexus

**AquaGrid Nexus** is a production-grade, climate-adaptive digital twin platform designed for tactical, high-stakes command center operations. Built with a brutalist spatial UI and dynamic agentic intelligence, it provides real-time geospatial infrastructure mapping and simulates climate stress conditions to perform autonomous anomaly detection and mitigation.

---

## 🚀 Features

- **Spatial UI & Digital Twin Integration**: Built with React Flow, featuring a cinematic, brutalist spatial UI for interactive geospatial infrastructure mapping.
- **Dynamic HUD & Visuals**: 10 high-impact visual enhancements including radar sweeps, CRT terminal node interactions with typing animations, glitch effects, and tactical HUD elements.
- **Agentic Intelligence & Anomaly Mitigation**: Integrated Corrective Agentic Architecture for autonomous anomaly detection and real-time operational mitigation.
- **Live Telemetry & Climate Stress Simulation**: Full-stack bidirectional state management using WebSockets and FastAPI to simulate real-time climate stress conditions and synthetic data telemetry.
- **High-Fidelity Landing Page**: A premium, visually stunning entry point designed for maximum impact and a hackathon-ready user experience.

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js (React)
- **Mapping & UI**: React Flow
- **Styling**: Tailwind CSS / Brutalist UI / Cinematic HUD Effects
- **State Management**: React Hooks & WebSocket context

### Backend
- **Framework**: FastAPI (Python)
- **Real-Time Communication**: WebSockets
- **Agentic Engine**: Corrective Agentic Architecture for anomaly detection
- **Data Engine**: Synthetic Data Intelligence Engine

---

## 💻 Installation & Setup

### Prerequisites
- Node.js (v18+)
- Python (3.9+)

### 1. Clone the repository
```bash
git clone https://github.com/bnssaanirudh/aquagrid-nexus.git
cd aquagrid-nexus
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
The Next.js application will be available at `http://localhost:3000`.

### 3. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows use `venv\Scripts\activate`
pip install -r requirements.txt
uvicorn main:app --reload
```
The FastAPI server will run on `http://localhost:8000`.

---

## 🤝 Contributing
Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com/bnssaanirudh/aquagrid-nexus/issues).

## 📄 License
This project is licensed under the MIT License.
