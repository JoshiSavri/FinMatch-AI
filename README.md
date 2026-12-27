# FinMatch AI 💰

### AI-Powered Financial Reconciliation Platform

**FinMatch AI** is an intelligent financial reconciliation platform designed to automate transaction matching across Bank Statements, Razorpay Payments, and Ledger Records. It helps identify mismatches, missing transactions, and duplicate entries while simplifying financial reporting through AI-powered assistance.

<p align="center">
  <a href="https://fin-match-ai.vercel.app/">
    <strong>🚀 Live Demo – Try FinMatch AI</strong>
  </a>
</p>

## 🌐 Live Application

**Website:** https://fin-match-ai.vercel.app/

## ✨ Key Features

- **User Authentication:** Secure signup, login, and session management.
- **Automated Reconciliation:** Upload bank, Razorpay, and ledger files to compare transactions.
- **Discrepancy Detection:** Identify matched, mismatched, missing, and duplicate transactions.
- **Financial Dashboard:** View reconciliation summaries and financial activity.
- **Report Generation:** Download reconciliation reports in CSV and Excel formats.
- **AI Assistant:** Get AI-powered assistance for financial reconciliation using Gemini and retrieval-augmented generation (RAG).
- **Data Management:** Store and manage user-specific financial reconciliation records.

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript, CSS |
| Backend | Python, FastAPI |
| Database | MongoDB Atlas |
| AI Integration | Google Gemini API, RAG |
| API Communication | REST APIs, Axios |
| Deployment | Vercel (Frontend), Render (Backend) |
| Version Control | Git, GitHub |

## 🏗️ Architecture

- **Frontend:** React application deployed on Vercel.
- **Backend:** FastAPI REST API deployed on Render.
- **Database:** MongoDB Atlas for storing user and reconciliation data.
- **AI Layer:** Gemini-powered assistant with RAG-based context retrieval.

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/JoshiSavri/FinMatch-AI.git
cd FinMatch-AI
```

### 2. Backend Setup

```bash
cd backend
python -m venv venv
```

Activate the virtual environment:

**Windows:**
```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure the required environment variables in a `.env` file, including your MongoDB connection string, authentication secret, and Gemini API key.

Run the backend:

```bash
python -m uvicorn app.main:app --reload --port 8081
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Configure the frontend API URL in `.env`:

```env
VITE_API_BASE_URL=http://localhost:8081/api
```

Start the frontend:

```bash
npm run dev
```

Open the local application at `http://localhost:5173`.

## 📂 Project Structure

```text
FinMatch-AI/
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── database/
│   │   └── main.py
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── services/
│   └── package.json
│
├── datasets/
├── .gitignore
└── README.md
```

## 🎯 Project Objective

The objective of FinMatch AI is to reduce manual financial reconciliation efforts, improve transaction accuracy, and make financial data analysis more accessible through automation and generative AI.

## 👩‍💻 Developed By

**Savri Joshi**

B.Tech – Artificial Intelligence and Data Science

[GitHub Repository](https://github.com/JoshiSavri/FinMatch-AI) | [Live Application](https://fin-match-ai.vercel.app/)
