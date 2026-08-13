from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Optional
from datetime import datetime

app = FastAPI(title="Sentinel Health Risk Predictor API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class HealthData(BaseModel):
    age: int
    bmi: float
    blood_pressure: int
    glucose_level: float

class ChatQuery(BaseModel):
    question: str
    patient_data: Optional[HealthData] = None
    risk_score: Optional[float] = None
    risk_level: Optional[str] = None

@app.post("/api/predict")
def predict_health_risk(data: HealthData):
    # 1. AI Health Risk Prediction (0-100)
    base_risk = 10.0
    
    # Calculate feature impacts
    age_impact = min(20.0, max(0.0, (data.age - 20) * 0.35))
    bmi_impact = min(30.0, max(0.0, (data.bmi - 22) * 1.8))
    bp_impact = min(25.0, max(0.0, (data.blood_pressure - 115) * 0.5))
    glucose_impact = min(35.0, max(0.0, (data.glucose_level - 90) * 0.6))
    
    total_risk = round(min(100.0, max(0.0, base_risk + age_impact + bmi_impact + bp_impact + glucose_impact)), 1)
    
    if total_risk >= 70:
        risk_level = "High"
    elif total_risk >= 35:
        risk_level = "Moderate"
    else:
        risk_level = "Low"

    # 2. Explainable AI Feature Impacts
    # Calculate relative percentages for progress bars
    total_factors = age_impact + bmi_impact + bp_impact + glucose_impact
    if total_factors == 0:
        total_factors = 1.0
        
    xai_factors = [
        {
            "feature": "Glucose",
            "value": f"{data.glucose_level} mg/dL",
            "score": round((glucose_impact / total_factors) * 100),
            "impact_label": "High impact" if glucose_impact > 15 else "Moderate impact" if glucose_impact > 5 else "Low impact",
            "raw_impact": glucose_impact
        },
        {
            "feature": "BMI",
            "value": f"{data.bmi}",
            "score": round((bmi_impact / total_factors) * 100),
            "impact_label": "High impact" if bmi_impact > 15 else "Moderate impact" if bmi_impact > 5 else "Low impact",
            "raw_impact": bmi_impact
        },
        {
            "feature": "Blood Pressure",
            "value": f"{data.blood_pressure} mmHg",
            "score": round((bp_impact / total_factors) * 100),
            "impact_label": "High impact" if bp_impact > 15 else "Moderate impact" if bp_impact > 5 else "Low impact",
            "raw_impact": bp_impact
        },
        {
            "feature": "Age",
            "value": f"{data.age} yrs",
            "score": round((age_impact / total_factors) * 100),
            "impact_label": "High impact" if age_impact > 15 else "Moderate impact" if age_impact > 5 else "Low impact",
            "raw_impact": age_impact
        }
    ]
    xai_factors.sort(key=lambda x: x["raw_impact"], reverse=True)

    # 3. Smart Health Alerts
    alerts = []
    if data.glucose_level >= 126:
        alerts.append({"type": "critical", "message": "Fasting glucose is above 126 mg/dL (Diabetic range threshold). Immediate endocrinologist evaluation recommended."})
    elif data.glucose_level >= 100:
        alerts.append({"type": "warning", "message": "Fasting glucose is in the pre-diabetic range (100-125 mg/dL). Reduce refined sugars."})
        
    if data.blood_pressure >= 140:
        alerts.append({"type": "critical", "message": "Systolic Blood Pressure is Stage 2 Hypertensive (>= 140 mmHg). Monitor closely and consult a physician."})
    elif data.blood_pressure >= 130:
        alerts.append({"type": "warning", "message": "Systolic Blood Pressure is Stage 1 Hypertensive (130-139 mmHg). Limit sodium intake."})
        
    if data.bmi >= 30:
        alerts.append({"type": "critical", "message": "BMI indicates Obesity (>= 30). High correlation with cardiovascular and metabolic risk."})
    elif data.bmi >= 25:
        alerts.append({"type": "warning", "message": "BMI indicates Overweight status (25-29.9). Consider dietary and active movement adjustments."})

    # 4. Personalized Health Insights
    insights = []
    if data.glucose_level > 100 or data.bmi > 25:
        insights.append("Engage in at least 150 minutes of moderate-intensity aerobic exercise per week.")
        insights.append("Incorporate low glycemic index foods to stabilize insulin and blood sugar spikes.")
    if data.blood_pressure > 120:
        insights.append("Adopt the DASH diet protocol (high in potassium, magnesium, and fiber, low in sodium).")
        insights.append("Practice daily stress-reduction techniques such as guided breathwork or meditation.")
    if not insights:
        insights.append("Maintain your current balanced diet and regular physical activity routine.")
        insights.append("Schedule routine annual biometric wellness screenings.")

    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    return {
        "timestamp": timestamp,
        "risk_score": total_risk,
        "risk_level": risk_level,
        "xai_factors": xai_factors,
        "alerts": alerts,
        "insights": insights,
        "inputs": data.dict()
    }

@app.post("/api/chat")
def health_assistant_chat(query: ChatQuery):
    q = query.question.lower().strip()
    
    if "why" in q and "high" in q or "risk" in q and "why" in q:
        return {"response": f"Your risk score is currently elevated due to factors that deviate from optimal baselines. In our explainable AI model, key drivers like Fasting Glucose and BMI contribute most heavily to your calculated score."}
    elif "bmi" in q:
        return {"response": "Body Mass Index (BMI) measures body fat based on height and weight. A BMI between 18.5 and 24.9 is considered normal range. Values above 25 increase metabolic and cardiovascular strain."}
    elif "factor" in q or "most" in q or "affect" in q:
        return {"response": "The factor affecting your score most is Fasting Glucose, followed by Systolic Blood Pressure and BMI. Managing blood sugar levels through diet and activity yields the highest risk reduction."}
    elif "improve" in q or "lower" in q or "reduce" in q:
        return {"response": "To lower your risk score: 1) Reduce dietary refined carbs and sodium, 2) Aim for 30 minutes of daily cardio, 3) Monitor fasting glucose and blood pressure weekly."}
    else:
        return {"response": f"Based on your health metrics (Age: {query.patient_data.age if query.patient_data else 'N/A'}, BMI: {query.patient_data.bmi if query.patient_data else 'N/A'}), maintaining regular vitals logging and following your personalized health insights is recommended."}
