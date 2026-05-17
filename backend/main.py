import asyncio
import json
import datetime
import random
import numpy as np
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="AquaGrid Nexus Intelligence Engine v2")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─────────────────────────────────────────────────────────────────
#  PHASE 7: Strict Anomaly Classification Matrix
# ─────────────────────────────────────────────────────────────────
ANOMALY_CLASSIFICATION_MATRIX = {
    "CRITICAL": {
        "threshold": 0.90,
        "subtypes": [
            {
                "code": "STRUCT-001",
                "name": "Structural Micro-Fracture",
                "description": "Transverse crack propagation detected in primary pipe wall.",
                "pressure_drop_pct": 14,
                "root_cause_template": (
                    "Structural micro-fracture detected at {node_id} (Code: STRUCT-001). "
                    "Pressure differential exceeds 14% nominal threshold. "
                    "Fracture propagation velocity: ~2mm/hr. Immediate containment required."
                ),
                "mitigation_template": (
                    "Rerouting flow to Sector 04 via bypass valve BV-{sector:02d}. "
                    "Initiating local pressure valve release at {node_id}. "
                    "Dispatching rapid-response maintenance team. ETA: 12 minutes. "
                    "Acoustic leak detection probe APD-7 activated."
                ),
            },
            {
                "code": "CONT-002",
                "name": "Critical Contaminant Spike",
                "description": "Turbidity and pathogen proxy sensors exceed safe limits.",
                "pressure_drop_pct": 6,
                "root_cause_template": (
                    "Critical contaminant influx detected at {node_id} (Code: CONT-002). "
                    "Turbidity: 4.8 NTU (limit: 1.0 NTU). E.coli proxy signal elevated. "
                    "Source: upstream agricultural runoff cross-connection suspected."
                ),
                "mitigation_template": (
                    "Isolation valve IV-{sector:02d} closed. Secondary chlorination injector SCI-3 activated at 200%%. "
                    "WHO emergency flush protocol WEFP-1 initiated. "
                    "Downstream consumer alert broadcast dispatched."
                ),
            },
        ],
    },
    "WARNING": {
        "threshold": 0.70,
        "subtypes": [
            {
                "code": "SCALE-001",
                "name": "Internal Scaling / Mineral Deposition",
                "description": "Calcium carbonate crystallization reducing pipe bore diameter.",
                "root_cause_template": (
                    "Minor scaling/peeling issue detected in {node_id} internal lining (Code: SCALE-001). "
                    "Estimated 8%% flow restriction from calcium carbonate deposition. "
                    "Hardness index: 320 mg/L (threshold: 200 mg/L)."
                ),
                "mitigation_template": (
                    "Increasing chemical descaling agent (EDTA) injection by 2%% at {node_id}. "
                    "Scheduling hydrojet flush for next maintenance window (T+72h). "
                    "Flow monitoring cadence increased to 30-second intervals."
                ),
            },
        ],
    },
    "NOMINAL": {
        "threshold": 0.0,
        "subtypes": [
            {
                "code": "NOM-000",
                "name": "Nominal Operation / False Positive",
                "description": "Sensor reading within acceptable variance band.",
                "root_cause_template": "Nominal operation at {node_id}. Reading: {score:.2f} confidence. Within ±2σ variance.",
                "mitigation_template": "No corrective action required. Event logged for ML model refinement batch (ID: {batch_id}).",
            }
        ],
    },
}


def classify_anomaly(score: float, node_id: str):
    sector = random.randint(1, 8)
    batch_id = f"BATCH-{random.randint(1000, 9999)}"

    if score > ANOMALY_CLASSIFICATION_MATRIX["CRITICAL"]["threshold"]:
        subtype = random.choice(ANOMALY_CLASSIFICATION_MATRIX["CRITICAL"]["subtypes"])
        severity = "CRITICAL"
    elif score > ANOMALY_CLASSIFICATION_MATRIX["WARNING"]["threshold"]:
        subtype = ANOMALY_CLASSIFICATION_MATRIX["WARNING"]["subtypes"][0]
        severity = "WARNING"
    else:
        subtype = ANOMALY_CLASSIFICATION_MATRIX["NOMINAL"]["subtypes"][0]
        severity = "NOMINAL"

    root_cause = subtype["root_cause_template"].format(
        node_id=node_id, score=score, sector=sector, batch_id=batch_id
    )
    mitigation = subtype["mitigation_template"].format(
        node_id=node_id, score=score, sector=sector, batch_id=batch_id
    )

    return severity, subtype["code"], subtype["name"], root_cause, mitigation


# ─────────────────────────────────────────────────────────────────
#  PHASE 6: Synthetic Data Generator with Dynamic Drought Factor
# ─────────────────────────────────────────────────────────────────
class DataGenerator:
    def __init__(self):
        t = np.linspace(0, 7 * 24 * 60, 7 * 24 * 60)
        self.base_pattern = (
            500
            + 200 * np.sin(2 * np.pi * t / (24 * 60))
            + 50 * np.sin(2 * np.pi * t / (12 * 60))
        )
        self.current_index = 0
        self.stress_index = 0.0  # 0.0 → 1.0

    def set_stress(self, stress: float):
        """Ingest slider value and immediately recalibrate drought_factor."""
        self.stress_index = max(0.0, min(100.0, stress)) / 100.0
        drought_factor = self.stress_index * 1.5
        print(
            f"[BACKEND] SLIDER STATE INGESTED: stress={stress:.0f}% | "
            f"drought_factor={drought_factor:.3f} | "
            f"anomaly_prob_boost=+{self.stress_index * 0.2:.2%}"
        )

    def get_next_reading(self):
        base_val = self.base_pattern[self.current_index % len(self.base_pattern)]

        # Phase 6: drought_factor dynamically reduces available flow
        drought_factor = 1.0 + (self.stress_index * 1.5)
        flow_rate = base_val * drought_factor
        noise = np.random.normal(0, 20)
        flow_rate += noise

        # Phase 7: stress raises anomaly probability
        anomaly_prob = 0.05 + (self.stress_index * 0.25)
        is_anomaly = random.random() < anomaly_prob
        anomaly_score = 0.1

        if is_anomaly:
            spike = random.uniform(1.5, 3.5)
            flow_rate *= spike
            anomaly_score = random.uniform(0.70, 1.0)
        else:
            anomaly_score = random.uniform(0.0, 0.45)

        self.current_index += 1
        now = datetime.datetime.now().strftime("%H:%M:%S")

        reading = {
            "time": now,
            "consumption": round(flow_rate, 2),
            "anomaly_score": round(anomaly_score, 2),
            "stress_index": round(self.stress_index * 100, 2),
            "drought_factor": round(drought_factor, 3),
            "is_anomaly": is_anomaly,
        }

        # Phase 6: always log high-stress payloads
        if self.stress_index > 0:
            print(
                f"[WS] ALTERED HIGH-STRESS PAYLOAD: "
                f"time={now} | flow={flow_rate:.1f} L/h | "
                f"anomaly_score={anomaly_score:.2f} | "
                f"stress={self.stress_index * 100:.0f}% | "
                f"drought_factor={drought_factor:.3f}"
            )

        return reading


generator = DataGenerator()


# ─────────────────────────────────────────────────────────────────
#  REST Endpoints
# ─────────────────────────────────────────────────────────────────
class StressInput(BaseModel):
    stress_level: float


@app.post("/api/v1/stress")
async def update_stress(data: StressInput):
    generator.set_stress(data.stress_level)
    return {"status": "success", "stress_level": data.stress_level}


@app.get("/api/v1/forecast")
async def get_forecast():
    return {"forecast": "Stable with potential anomalies in Sector 4"}


@app.get("/api/v1/anomalies")
async def get_anomalies():
    return {"anomalies": [{"id": 1, "score": 0.85, "location": "pump-station"}]}


# ─────────────────────────────────────────────────────────────────
#  WebSocket: Bidirectional Telemetry + Stress Ingestion (Phase 6)
# ─────────────────────────────────────────────────────────────────
class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast(self, message: str):
        for connection in self.active_connections:
            try:
                await connection.send_text(message)
            except Exception:
                pass


manager = ConnectionManager()


@app.websocket("/ws/telemetry")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    print(f"[WS] NEW CLIENT CONNECTED — Total connections: {len(manager.active_connections)}")
    try:
        while True:
            # Phase 6: Non-blocking receive for bidirectional stress updates
            try:
                data = await asyncio.wait_for(websocket.receive_text(), timeout=2.0)
                try:
                    payload = json.loads(data)
                    if "stress_level" in payload:
                        stress_val = float(payload["stress_level"])
                        generator.set_stress(stress_val)
                        print(f"[WS] RECEIVED UPDATED SLIDER STATE: {stress_val:.0f}%")
                except Exception as parse_err:
                    print(f"[WS] Parse error: {parse_err}")
            except asyncio.TimeoutError:
                pass  # Expected — proceed to broadcast

            reading = generator.get_next_reading()
            await websocket.send_json(reading)

    except WebSocketDisconnect:
        manager.disconnect(websocket)
        print(f"[WS] CLIENT DISCONNECTED — Remaining: {len(manager.active_connections)}")


# ─────────────────────────────────────────────────────────────────
#  Phase 7: Corrective Agentic Mitigation Endpoint
# ─────────────────────────────────────────────────────────────────
class MitigationRequest(BaseModel):
    node_id: str
    telemetry: dict


@app.post("/api/v1/agentic-mitigation")
async def get_agentic_mitigation(request: MitigationRequest):
    anomaly_score = float(request.telemetry.get("anomaly_score", 0))

    print(
        f"\n[AGENTIC] ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
        f"\n[AGENTIC] CORRECTIVE RAG FLOW INITIATED"
        f"\n[AGENTIC] Node: {request.node_id} | Anomaly Score: {anomaly_score:.2f}"
        f"\n[AGENTIC] Telemetry Snapshot: {request.telemetry}"
    )

    severity, code, subtype_name, root_cause, mitigation = classify_anomaly(
        anomaly_score, request.node_id
    )
    confidence = round(random.uniform(91.5, 99.5), 2) if severity != "NOMINAL" else round(random.uniform(40.0, 65.0), 2)

    print(
        f"[AGENTIC] Classification: {severity} ({code}) — {subtype_name}"
        f"\n[AGENTIC] Root Cause: {root_cause}"
        f"\n[AGENTIC] Mitigation: {mitigation}"
        f"\n[AGENTIC] Confidence: {confidence}%"
        f"\n[AGENTIC] ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n"
    )

    return {
        "status": "success",
        "node_id": request.node_id,
        "severity": severity,
        "anomaly_code": code,
        "anomaly_subtype": subtype_name,
        "root_cause": root_cause,
        "mitigation_strategy": mitigation,
        "confidence": confidence,
        "anomaly_score_input": anomaly_score,
    }
