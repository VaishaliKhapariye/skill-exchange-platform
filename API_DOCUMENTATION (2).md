# SkillSwap Platform — REST API Documentation
**Base URL:** `http://localhost:8080/api`  
**Auth:** Bearer JWT Token in `Authorization` header  
**Content-Type:** `application/json`

---

## Authentication  `/api/auth`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | ❌ | Register new user |
| POST | `/auth/login` | ❌ | Login, get JWT token |

### POST /auth/register
```json
Request:
{
  "firstName": "Demo",
  "lastName": "User",
  "username": "demo.user",
  "email": "user@skillswap.com",
  "password": "password123",
  "location": "Mumbai, MH",
  "college": "ABC Engineering College"
}

Response 201:
{
  "success": true,
  "message": "Account created successfully!",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiJ9...",
    "tokenType": "Bearer",
    "userId": 1,
    "username": "demo.user",
    "email": "user@skillswap.com",
    "plan": "free"
  }
}
```

### POST /auth/login
```json
Request:
{
  "email": "user@skillswap.com",
  "password": "password123"
}

Response 200:
{
  "success": true,
  "message": "Login successful!",
  "data": { "token": "eyJ...", "userId": 1, "username": "demo.user" }
}
```

---

## Users  `/api/users`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/users/me` | ✅ | Get my profile |
| PUT | `/users/me` | ✅ | Update my profile |
| GET | `/users/{id}` | ✅ | Get user by ID |
| GET | `/users/me/skills` | ✅ | Get my skills |
| POST | `/users/me/skills` | ✅ | Add skill to profile |
| DELETE | `/users/me/skills/{skillId}` | ✅ | Remove a skill |
| GET | `/users/{id}/skills` | ✅ | Get another user's skills |

### PUT /users/me  (Update Profile)
```json
Request:
{
  "bio": "MCA student passionate about web dev",
  "location": "Mumbai, Maharashtra",
  "college": "ABC Engineering College",
  "githubUrl": "github.com/demo-user",
  "languages": "Hindi, English"
}
```

### POST /users/me/skills  (Add Skill)
```json
Request:
{
  "skillId": 5,
  "skillType": "teach",
  "proficiency": "expert"
}
```

---

## Skills  `/api/skills`  (Public — No Auth)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/skills` | ❌ | All skills |
| GET | `/skills/search?q=python` | ❌ | Search skills |
| GET | `/categories` | ❌ | All categories |
| GET | `/categories/{id}/skills` | ❌ | Skills by category |

---

## Matches  `/api/matches`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/matches` | ✅ | Send connect request |
| GET | `/matches/sent` | ✅ | My sent requests |
| GET | `/matches/received` | ✅ | Requests I received |
| GET | `/matches/accepted` | ✅ | Accepted matches |
| PUT | `/matches/{id}/respond` | ✅ | Accept or reject |
| GET | `/matches/score/{userId}` | ✅ | AI compat score |
| GET | `/matches/suggestions?minScore=70` | ✅ | AI suggestions |

### POST /matches  (Send Request)
```json
Request:
{
  "receiverId": 2,
  "teachSkillId": 5,
  "learnSkillId": 1,
  "message": "Hi! React for Python sounds like a great exchange!"
}

Response 201:
{
  "success": true,
  "message": "Match request sent!",
  "data": {
    "matchId": 1,
    "senderId": 1,
    "senderName": "Demo User",
    "receiverId": 2,
    "receiverName": "Priya Kaur",
    "status": "pending",
    "compatScore": 94.0,
    "teachSkill": "React.js",
    "learnSkill": "Python"
  }
}
```

### PUT /matches/{id}/respond  (Accept/Reject)
```json
Request:  { "action": "accept" }   or   { "action": "reject" }
```

### GET /matches/score/{userId}
```json
Response: { "userId": 2, "compatScore": 94.0 }
```

---

## Sessions  `/api/sessions`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/sessions` | ✅ | Schedule a session |
| GET | `/sessions/my` | ✅ | All my sessions |
| GET | `/sessions/my?status=scheduled` | ✅ | Filter by status |
| GET | `/sessions/upcoming` | ✅ | Upcoming sessions |
| GET | `/sessions/{id}` | ✅ | Session by ID |
| PUT | `/sessions/{id}/status` | ✅ | Update status |
| PUT | `/sessions/{id}/meeting-link` | ✅ | Add meeting link |

### POST /sessions  (Schedule)
```json
Request:
{
  "matchId": 1,
  "participantId": 2,
  "teachSkillId": 5,
  "learnSkillId": 1,
  "sessionMode": "video",
  "meetingLink": "meet.google.com/abc-123",
  "scheduledAt": "2026-06-01T18:00:00",
  "durationMin": 60,
  "notes": "We will start with React hooks"
}
```

### PUT /sessions/{id}/status
```json
Request:  { "status": "completed" }
// Options: scheduled | ongoing | completed | cancelled
```

---

## Chat  `/api/chat`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/chat/conversations` | ✅ | All conversations |
| POST | `/chat/conversations/{matchId}` | ✅ | Create conversation |
| GET | `/chat/conversations/{id}/messages` | ✅ | Get messages |
| POST | `/chat/messages` | ✅ | Send a message |
| PUT | `/chat/conversations/{id}/read` | ✅ | Mark as read |
| GET | `/chat/conversations/{id}/unread` | ✅ | Unread count |

### POST /chat/messages  (Send Message)
```json
Request:
{
  "convId": 1,
  "content": "Hey! Are we meeting at 6 PM?",
  "messageType": "text"
}
// messageType options: text | session_request | meet_link | file | emoji
```

---

## Ratings  `/api/ratings`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/ratings` | ✅ | Submit rating |
| GET | `/ratings/my` | ✅ | Ratings I received |
| GET | `/ratings/user/{userId}` | ✅ | Ratings for any user |
| GET | `/ratings/user/{userId}/summary` | ✅ | Avg rating + count |

### POST /ratings  (Submit)
```json
Request:
{
  "sessionId": 1,
  "ratedUserId": 2,
  "stars": 5,
  "reviewText": "Excellent teacher! Very clear explanations.",
  "skillId": 5
}
```

---

## Dashboard  `/api/dashboard`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/dashboard/stats` | ✅ | Quick stats |
| GET | `/dashboard/summary` | ✅ | Full summary |
| GET | `/dashboard/activity` | ✅ | Activity feed |

### GET /dashboard/stats — Response
```json
{
  "totalMatches": 12,
  "totalSessions": 8,
  "avgRating": 4.8,
  "skillsCount": 5,
  "pendingRequests": 2
}
```

---

## Availability  `/api/availability`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/availability/me` | ✅ | My available slots |
| POST | `/availability/me` | ✅ | Save availability |
| GET | `/availability/{userId}` | ✅ | User's availability |

### POST /availability/me  (Save Slots)
```json
Request:
[
  { "day": "Mon", "slot": "Evening" },
  { "day": "Mon", "slot": "Night"   },
  { "day": "Wed", "slot": "Evening" },
  { "day": "Fri", "slot": "Evening" }
]
// day options:  Mon Tue Wed Thu Fri Sat Sun
// slot options: Morning Afternoon Evening Night
```

---

## Standard Response Format
```json
{
  "success": true,
  "message": "Human readable message",
  "data": { ... }
}
```

## Error Response Format
```json
{
  "success": false,
  "message": "Error description",
  "data": null
}
```

## HTTP Status Codes
| Code | Meaning |
|------|---------|
| 200 | OK |
| 201 | Created |
| 400 | Bad Request / Validation error |
| 401 | Unauthorized (missing/invalid token) |
| 403 | Forbidden |
| 404 | Resource not found |
| 500 | Internal server error |

---

## How to Use JWT Token
```
After login, copy the token and add it to every request header:

Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1c2VyQHNraWxsc3dhcC5jb20i...
```

## Run the Application
```bash
# 1. Clone / setup project
# 2. Update application.properties with your MySQL password
# 3. Run:
mvn spring-boot:run

# API will be available at:
http://localhost:8080/api
```
