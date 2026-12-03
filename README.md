# VISTRAA — Affective AI & 3D Virtual Try-On Fashion Ecosystem

**Vistraa** is a zero-inventory, full-stack AI fashion commerce platform that translates natural-language emotional prompts into generative textile patterns, renders contoured 3D garments over a live webcam feed using real-time pose landmarking, and dispatches orders to blind-fulfillment print partners.

---

## System Architecture

\+---------------------------+      REST / JWT       +----------------------------------+
|   Next.js 16 Web Client   | <-------------------> |  Spring Boot 3 Core E-Commerce   |
|  Three.js + MediaPipe AR  |                       |  Auth, Catalog, Studio, Orders   |
+-------------+-------------+                       +----------+--------------+--------+
              |                                                |              |
              | Affective NLP                                  | JPA/JDBC     | Blind Webhook
              v                                                v              v
+---------------------------+                       +------------------+ +-------------+
|  FastAPI AI Microservice  |                       |    Supabase      | |   Vendor    |
|  Sentiment & Palette Gen  |                       |   PostgreSQL     | | Fulfillment |
+---------------------------+                       +------------------+ +-------------+
\
### Microservices & Tech Stack
- **Web Client (vistraa-client)**: Next.js 16, React, Tailwind CSS v4, Three.js (ShapeGeometry + procedural CanvasTexture shaders), MediaPipe Pose.
- **Core Commerce API (vistraa-backend)**: Java 17, Spring Boot 3, Spring Security + Stateless JWT, Spring Data JPA/Hibernate.
- **AI Affective Engine (ai-service)**: Python FastAPI, NLP Sentiment Classifier (CALM, ENERGETIC, MYSTERIOUS), dynamic hex palette & textile prompt synthesizer.
- **Database & Cloud**: Supabase (PostgreSQL), Vercel (Frontend), Render (Backend & AI Microservices).

---

## Core Features

1. **Affective Textile Synthesis**: Converts user mood prompts into sentiment scores, enriched textile design prompts, and 3-color generative palettes.
2. **Real-Time 3D AR Try-On Studio (/)**:
   - Tracks shoulder and hip landmarks via MediaPipe Pose at real-time frame rates.
   - Dynamically switches contoured 3D silhouettes (tshirt, hoodie, saree) with Z-axis chest/pleat curvature.
   - Live shader controls for Pattern Scale, Fabric Opacity, and Weave Glossiness.
3. **My Studio & Saved Designs**: Authenticated users persist custom AI garment configurations in PostgreSQL and reload them into the 3D try-on viewport in one click.
4. **Blind-Vendor Fulfillment & Operations Console (/admin)**:
   - Automated JSON webhook dispatch upon checkout (DISPATCHED_TO_VENDOR).
   - Live /admin console tracking GMV revenue, fulfillment pipeline states (PAID -> PRINTING_FABRIC -> SHIPPED -> DELIVERED), and dynamic catalog inventory.

---

## Key REST API Endpoints

| Method | Endpoint | Service | Description |
| :--- | :--- | :--- | :--- |
| POST | /api/v1/auth/register | Spring Boot | Register user and issue JWT |
| POST | /api/v1/auth/login | Spring Boot | Authenticate credentials and return JWT |
| GET | /api/v1/products | Spring Boot | Fetch catalog with sizes, fabrics, and 3D meshType |
| POST | /api/v1/ai/analyze | FastAPI | Analyze mood prompt and return sentiment + color palette |
| POST | /api/v1/designs | Spring Boot | Save custom AI garment design to My Studio |
| GET | /api/v1/designs/user/{email} | Spring Boot | Retrieve user saved AI designs |
| POST | /api/v1/orders/checkout | Spring Boot | Persist order and trigger blind-vendor webhook |
| GET | /api/v1/orders/user/{email} | Spring Boot | Fetch customer order and fulfillment history |
| GET | /api/v1/admin/stats | Spring Boot | Aggregate GMV, order count, and catalog KPIs |
| PATCH | /api/v1/admin/orders/{id}/status | Spring Boot | Advance vendor fulfillment pipeline status |

---

## Local Development Setup

### 1. Spring Boot Backend
\\ash
cd vistraa-backend
./mvnw spring-boot:run
\
### 2. Python FastAPI AI Service
\\ash
cd ai-service
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
\
### 3. Next.js Frontend
\\ash
cd vistraa-client
npm install
npm run dev
\