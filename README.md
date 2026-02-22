# SignVision AI 🖐️

An advanced, real-time hand sign prediction system using **FastAPI** (Python) for the machine learning backend and **React** (Vite) for the premium frontend interface.

## 🚀 Features
- **Real-time Detection**: Live webcam feed processing.
- **MediaPipe Tasks API**: High-precision hand landmark tracking (Python 3.13+ compatible).
- **Premium UI**: Dark mode, glassmorphism, and smooth animations using Framer Motion.
- **Statistical Analysis**: Breakdown of individual finger states (Extended vs Folded).
- **Auto-Model Download**: Automatically fetches the required MediaPipe model on startup.

## 🛠️ Tech Stack
- **Frontend**: React 19, Vite, Axios, Framer Motion, Lucide Icons, React Webcam, Tailwind CSS 4.
- **Backend**: FastAPI, MediaPipe Tasks, OpenCV, NumPy.

## 🏃 Getting Started

### 1. Backend Setup
```bash
cd backend
python -m venv venv

# Windows
.\venv\Scripts\activate
# Linux/Mac
source venv/bin/activate

pip install -r requirements.txt
python main.py
```
*The server will automatically download the `hand_landmarker.task` model file on its first run.*

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## 📝 Usage
1. Ensure your webcam is connected.
2. Grant camera permissions in the browser.
3. Try the following gestures:
   - **Fist**: All fingers folded.
   - **Open Palm**: All fingers extended.
   - **Victory**: Index and Middle fingers extended.
   - **Thumbs Up**: Only thumb extended.
   - **Pointing Up**: Only index finger extended.
   - **Spider-Man**: Thumb, Index, and Pinky extended.

## ⚙️ How it works
The system captures frames from the browser's webcam and sends them to the FastAPI server. The server uses **MediaPipe Hand Landmarker** to identify 21 landmark points. Custom heuristic logic determines finger extension based on the relative coordinates of tips and joints, identifying common signs with high accuracy.

## 🔗 Repository
[https://github.com/Logesh-vr/SignSenseAI.git](https://github.com/Logesh-vr/SignSenseAI.git)
