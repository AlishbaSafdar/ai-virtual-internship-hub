# Frontend: AI Virtual Internship Hub

React app for students, mentors and admins.

## Run
Start the Django backend first (http://127.0.0.1:8000), then:

```
npm install
npm start
```

The app opens at http://localhost:3000.

## Main folders
- `src/pages`: the screens (Login, Assessment, Tasks, Analytics, Portfolio, Mentor and Admin dashboards)
- `src/components`: shared pieces such as the sidebars and the chatbot
- `src/services/api.js`: Axios setup that attaches the JWT token to requests