# 🚀 Complete Deployment Guide — CampusEvent Hub

This guide explains step-by-step how to deploy your entire project (**Frontend HTML/CSS/JS + Python FastAPI + SQLite Database**) to create a live public website accessible anywhere on the internet.

---

## Project Deployment Overview

Your project is configured so that **Python FastAPI serves both the REST API AND the HTML/CSS/JS frontend website on a single server**. This means you only need to deploy **1 single Python Web Service**!

```
               +-------------------------------------------+
               |             Render.com / Railway          |
               |                                           |
               |  +-------------------------------------+  |
               |  |  Python FastAPI Backend             |  |
               |  |  (backend/main.py)                  |  |
               |  +-------------------------------------+  |
               |                     |                     |
               |       +-------------+-------------+       |
               |       |                           |       |
               |       v                           v       |
               |  SQLite Database           Root Frontend  |
               |  (backend/events.db)      (index.html)    |
               +-------------------------------------------+
```

---

## 📌 Step-by-Step Deployment on Render.com (100% Free & Recommended)

### Step 1: Push Code to GitHub

Open terminal in `c:\vishnu103\EventManagements` and run:

```bash
# Initialize git (if not already done)
git init

# Add all project files
git add .

# Commit changes
git commit -m "Complete Event Management Website & Python Backend"

# Create a repository on GitHub (github.com/new) named "CampusEvent"
# Connect local repo to GitHub:
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/CampusEvent.git
git branch -M main
git push -u origin main
```

---

### Step 2: Deploy Web Service on Render.com

1. Go to **[https://render.com](https://render.com)** and create a free account.
2. Click **New +** button (top right) and select **Web Service**.
3. Choose **Build and deploy from a Git repository** and connect your GitHub account.
4. Select your **`CampusEvent`** repository.
5. Fill in the deployment details:
   - **Name**: `campusevent-hub` (or your preferred site name)
   - **Region**: Select closest region (e.g., Singapore / US East)
   - **Branch**: `main`
   - **Runtime**: `Python 3`
   - **Build Command**: 
     ```bash
     pip install -r backend/requirements.txt
     ```
   - **Start Command**: 
     ```bash
     uvicorn backend.main:app --host 0.0.0.0 --port $PORT
     ```
   - **Instance Type**: `Free`

6. Scroll down and click **Create Web Service**.

---

### Step 3: Access Your Live Public Website 🎉

Render will build and deploy your project automatically in 1–2 minutes. Once finished, Render will display your live site URL:

👉 **`https://campusevent-hub.onrender.com`**

- **Live Calendar Web App**: `https://campusevent-hub.onrender.com/`
- **SQLite Database API**: `https://campusevent-hub.onrender.com/api/events`
- **Swagger Documentation**: `https://campusevent-hub.onrender.com/docs`

---

## Alternative Deployment Platforms

### Option B: Deploy on Railway.app
1. Sign up at **[https://railway.app](https://railway.app)**.
2. Click **New Project** -> **Deploy from GitHub Repo**.
3. Select your repository. Railway automatically detects `Dockerfile` or `Procfile` and deploys your website instantly.

### Option C: Deploy with Docker
Your project includes a ready-to-use `Dockerfile`. To run with Docker locally or on any cloud VPS (DigitalOcean / AWS / Linode):

```bash
# Build Docker image
docker build -t campusevent .

# Run container on port 8000
docker run -d -p 8000:8000 --name campusevent-app campusevent
```

---

## Summary of Deployment Files Included in Repo

| File | Purpose |
| :--- | :--- |
| `backend/main.py` | Python FastAPI REST API server + Static HTML host |
| `backend/database.py` | SQLite database table creator & seed data |
| `backend/requirements.txt` | Python packages (`fastapi`, `uvicorn`, `pydantic`) |
| `Procfile` | Production web command for Render / Railway |
| `render.yaml` | One-click Render infrastructure blueprint |
| `Dockerfile` | Container configuration for Docker hosting |
| `index.html` | Ultra-premium event management HTML5 UI |
| `style.css` | Styling, dark mode themes, badges & animations |
| `app.js` | Interactive 7-column calendar, CRUD operations & API sync |
