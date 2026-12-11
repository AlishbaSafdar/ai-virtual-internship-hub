# AI-Supported Virtual Internship Hub

An AI-powered platform where freelancing beginners practise real tasks. Students take a skill assessment, get tasks matched to their level, submit work for AI evaluation, and receive mentor feedback. Final year project, Virtual University of Pakistan.

## Features
- Role-based login (student, mentor, admin) with JWT
- Skill assessment across 3 domains that recommends a domain and level
- Content-based task recommendation
- AI evaluation: NLTK text analysis, TF-IDF + cosine similarity plagiarism check, basic image check for design tasks
- Mentor dashboard with comments, approval status and progress charts
- Student analytics with KMeans performance clustering
- Downloadable PDF portfolio
- AI career chatbot (Gemini API)
- Admin dashboard

## Tech stack
React, Axios, Chart.js, Bootstrap | Python, Django REST Framework, Simple JWT | SQLite + MongoDB (MongoEngine) | NLTK, scikit-learn, Pillow, ReportLab | Google Gemini API

## Screenshots
(add 3 or 4 images here)

## Run it locally
Needs Python 3, Node.js, MongoDB running on localhost:27017, and internet on the first run (NLTK downloads data).

Backend (PowerShell):
```
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
cd internship_hub
copy .env.example .env
python manage.py migrate
python manage.py loaddata seed_data/domains_questions.json
python manage.py createsuperuser
python manage.py runserver
```
Open `.env` and add your own Gemini key (free from Google AI Studio). Import `seed_data/tasks.json` into the MongoDB database `ai_virtual_internship_hub`, collection `task`, using Compass.

Frontend:
```
cd frontend
npm install
npm start
```

## Author
Alishba Safdar, Software Engineering, Virtual University of Pakistan