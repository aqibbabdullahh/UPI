# 🛡️ VigilantPay - AI-Powered UPI Fraud Detection

Real-time fraud detection system for UPI transactions using Random Forest ML and Firebase integration.

[![Watch the Demo Video](https://img.youtube.com/vi/xV30pIsWXLg/0.jpg)](https://youtu.be/xV30pIsWXLg)

> **Note**: If the video doesn't play above, you can [view it directly here](./SystemDesignDiagrams/demo.mp4)

## 🚀 Features

- **AI Fraud Detection**: Random Forest model analyzing 22+ transaction parameters
- **Real-time Verification**: Instant UPI ID fraud checks before transactions
- **Google Authentication**: Secure Firebase-based login system
- **Transaction Management**: Complete history, statements, and beneficiary management
- **Modern UI**: React + Tailwind CSS with Framer Motion animations

## 🏗️ Architecture

```
┌─────────────┐      ┌──────────────┐      ┌─────────────┐
│   React     │─────▶│   Firebase   │      │   Flask     │
│  Frontend   │      │  (Auth + DB) │      │  ML Server  │
│  (Vite)     │◀─────│              │◀─────│   (API)     │
└─────────────┘      └──────────────┘      └─────────────┘
                              │                    │
                              │                    │
                         Firestore            RF Model
                         Users/Txns           (22 features)
```

## 📦 Tech Stack

**Frontend**: React 18, Vite, Tailwind CSS, Radix UI, Firebase SDK  
**Backend**: Flask 3, scikit-learn, Flask-CORS  
**Database**: Firebase Firestore  
**ML Model**: Random Forest Classifier (99.9% accuracy)

## ⚡ Quick Start

### Prerequisites
- Node.js 18+
- Python 3.11+
- Firebase account with project setup

### 1. Clone Repository
```bash
git clone https://github.com/aqibbabdullahh/FraudDetectionUsingGAN.git
cd FraudDetectionUsingGAN
```

### 2. Backend Setup
```bash
cd AI_model_server_Flask
pip install -r requirements.txt
python app.py
# Server runs on http://127.0.0.1:5000
```

### 3. Frontend Setup
```bash
cd fraudAI_Frontend_React
npm install

# Create .env file with Firebase credentials:
# VITE_FIREBASE_API_KEY=your_api_key
# VITE_FIREBASE_AUTH_DOMAIN=your_domain
# VITE_FIREBASE_PROJECT_ID=your_project_id
# VITE_FIREBASE_STORAGE_BUCKET=your_bucket
# VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
# VITE_FIREBASE_APP_ID=your_app_id

npm run dev
# App runs on http://localhost:5173
```

## 🔍 ML Model Features (22 Parameters)

Transaction Amount, Frequency, Recipient Verification Status, Blacklist Status, Device Fingerprinting, VPN Usage, Geo-Location Flags, Behavioral Biometrics, Time Since Last Transaction, Social Trust Score, Account Age, High-Risk Transaction Times, Past Fraud Flags, Location Inconsistencies, Normalized Amount, Context Anomalies, Fraud Complaints, Merchant Mismatch, Daily Limit Status, High-Value Transaction Flags, and One-Hot Encoded Features.

## 📸 Screenshots

![Dashboard](https://i.imgur.com/1mgOS8m.png)
![Fraud Detection](https://i.imgur.com/4h5D08o.png)
![Transactions](https://i.imgur.com/6AwLhGA.png)

## 📡 API Endpoints

**Base URL**: `http://127.0.0.1:5000`

- `GET /` - Health check
- `POST /predict` - Fraud prediction
  ```json
  {
    "features": [22 numerical values]
  }
  ```
  Response: `{"prediction": [0 or 1]}`

## 🔒 Security

- Firebase Authentication with Google Sign-In
- UPI ID format validation (regex + provider whitelist)
- Environment variable protection for API keys
- CORS enabled for secure cross-origin requests

**Note**: Ensure Firebase credentials are configured before running the frontend. Train the Random Forest model using notebooks in `AI_model_Py_Scripts/` if `best_rf_model (1).pkl` is missing.
