# 🏢 Aurelia Grand Hotel - AI-Powered 3D Elevator Digital Twin

An interactive, real-time 3D Digital Twin platform for high-rise elevator management, integrating Computer Vision passenger tracking, Predictive Maintenance analytics, Eco-mode power optimization, and Automated Fire Evacuation protocols.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/React-18.x-61DAFB?logo=react)
![Three.js](https://img.shields.io/badge/Three.js-r128-black?logo=three.js)
![Node.js](https://img.shields.io/badge/Node.js-Express-green?logo=node.js)
![Python](https://img.shields.io/badge/Python-OpenCV-yellow?logo=python)
![Socket.IO](https://img.shields.io/badge/Socket.IO-Realtime-010101?logo=socket.io)

---

## 🌟 Key Features

- 🏙️ **Interactive 3D Architectural View**: High-fidelity 10-floor panoramic hotel model built with **Three.js** and physics-based GSAP animation kinetics.
- 👁️ **AI Vision Passenger Detection**: Live camera feed powered by **OpenCV** with HOG human detector to count passengers in real-time and alert capacity overloads (>8 passengers).
- ⚡ **Eco-Mode Power Optimization**: Automated standby state activation for idle elevators to minimize hotel power consumption.
- 🛠️ **Predictive Maintenance Telemetry**: Live monitoring of motor temperature, vibration metrics, wear level percentage, and door cycle counts.
- 🔥 **Emergency Fire Evacuation System**: Emergency trigger protocol forcing all elevator cabins to return immediately to Ground level with dynamic alarm lights and sound effects.
- 🔊 **Realistic Audio Feedback**: Positional sounds for elevator engine operations, floor arrival chimes, and emergency sirens using **Howler.js**.

---

## 🛠️ Tech Stack

- **Frontend**: React, Tailwind CSS, Three.js, OrbitControls, GSAP, Howler.js
- **Backend**: Node.js, Express, Socket.IO
- **AI/Vision**: Python, OpenCV (cv2), python-socketio, Base64 Stream Encoding

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- Python (v3.9+) & WebCam

### Installation & Execution

1. **Clone the repository**:
   ```bash
   git clone [https://github.com/yossef1907/elevator-digital-twin.git](https://github.com/yossef1907/elevator-digital-twin.git)
   cd elevator-digital-twin