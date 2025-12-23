# Scalable RESTful API Architecture Demo

This project demonstrates a high-performance backend architecture designed for data-heavy SaaS applications.

## 🚀 Features Demonstrated
- **Microservices-ready Logic**: Modular separation of concerns.
- **Redis Caching**: Caching layer for high-read endpoints (SEO Analysis).
- **Async Job Queues**: Job offloading for long-running tasks (AI Generation).
- **Real-time Monitoring**: WebSocket-powered dashboard showing system health.

## 🛠 Tech Stack
- **Backend**: Node.js, Express, Socket.io
- **Frontend**: React, Vite, Framer Motion, Tailwind CSS
- **Simulation**: Custom in-memory classes simulating Redis, BullMQ, and Postgres for easy validation without infrastructure overhead.

## ▶️ How to Run
1. **Start Backend**:
   ```bash
   cd backend
   npm start
   ```

2. **Start Frontend**:
   ```bash
   cd frontend
   npm run dev
   ```

3. Open `http://localhost:5173` to view the **Live Architecture Dashboard**.
