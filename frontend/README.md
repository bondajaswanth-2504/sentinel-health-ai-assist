# Sentinel Health AI v2 - Complete Hackathon Package

This project implements all 7 architecture features requested:
1. **AI Health Risk Prediction** (Age, BMI, BP, Fasting Glucose -> 0-100 Score)
2. **Explainable AI (XAI)** (Relative factor impact visual bars)
3. **Health Trend Dashboard** (Tracks reading history)
4. **Smart Health Alerts** (Triggers on clinical thresholds)
5. **Personalized Health Insights** (Lifestyle & monitoring recommendations)
6. **AI Health Assistant** (Interactive Q&A chat endpoint)
7. **Health Report Generator** (Downloadable / Printable formal medical summary)

## Quick Start (Cursor / Local)

1. Unzip the project and open the `sentinel_health_v2` folder in Cursor.
2. Open two terminals in Cursor.

### Backend Terminal:
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

### Frontend Terminal:
```bash
cd frontend
npm install
npm run dev
```
