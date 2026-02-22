from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
import mediapipe as mp
from mediapipe.tasks import python
from mediapipe.tasks.python import vision
import cv2
import numpy as np
import io
import os

app = FastAPI()

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Hand Landmarker
model_path = 'hand_landmarker.task'

# Download the model if it doesn't exist
if not os.path.exists(model_path):
    print("Downloading hand_landmarker.task...")
    import requests
    url = "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task"
    response = requests.get(url)
    with open(model_path, "wb") as f:
        f.write(response.content)
    print("Download complete.")

base_options = python.BaseOptions(model_asset_path=model_path)
options = vision.HandLandmarkerOptions(base_options=base_options, num_hands=1)
detector = vision.HandLandmarker.create_from_options(options)

def get_finger_status(landmarks):
    # landmarks is a list of normalized landmarks (21 points)
    # 4: thumb_tip, 3: thumb_ip, 2: thumb_mcp
    # 8: index_finger_tip, 6: index_finger_pip
    # 12: middle_finger_tip, 10: middle_finger_pip
    # 16: ring_finger_tip, 14: ring_finger_pip
    # 20: pinky_tip, 18: pinky_pip
    
    fingers = []
    
    # Thumb: simplified comparison
    if landmarks[4].y < landmarks[3].y:
        fingers.append(1)
    else:
        fingers.append(0)
        
    # Index
    if landmarks[8].y < landmarks[6].y:
        fingers.append(1)
    else:
        fingers.append(0)
        
    # Middle
    if landmarks[12].y < landmarks[10].y:
        fingers.append(1)
    else:
        fingers.append(0)
        
    # Ring
    if landmarks[16].y < landmarks[14].y:
        fingers.append(1)
    else:
        fingers.append(0)
        
    # Pinky
    if landmarks[20].y < landmarks[18].y:
        fingers.append(1)
    else:
        fingers.append(0)
        
    return fingers

def predict_sign(fingers):
    if fingers == [0, 0, 0, 0, 0]:
        return "Fist"
    elif fingers == [1, 1, 1, 1, 1]:
        return "Open Palm"
    elif fingers == [0, 1, 1, 0, 0]:
        return "Victory / Peace"
    elif fingers == [1, 0, 0, 0, 0]:
        return "Thumbs Up"
    elif fingers == [0, 1, 0, 0, 0]:
        return "Pointing Up"
    elif fingers == [1, 1, 0, 0, 1]:
        return "Spider-Man"
    else:
        return "Unknown"

@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    contents = await file.read()
    nparr = np.frombuffer(contents, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    
    # Convert BGR to RGB
    img_rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    
    # Create MediaPipe Image
    mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=img_rgb)
    
    # Detect
    detection_result = detector.detect(mp_image)
    
    if not detection_result.handedness or not detection_result.hand_landmarks:
        return {"prediction": "No Hand", "fingers_status": [0,0,0,0,0]}
    
    # Get landmarks for the first hand
    landmarks = detection_result.hand_landmarks[0]
    fingers = get_finger_status(landmarks)
    prediction = predict_sign(fingers)
    
    return {
        "prediction": prediction,
        "fingers_status": fingers
    }

@app.get("/")
def read_root():
    return {"status": "Hand Sign Prediction API is running (Tasks API)"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
