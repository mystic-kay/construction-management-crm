# 🚀 Quick Start Guide

## Your Construction CRM is Ready!

### 1️⃣ Access Your Application

#### Frontend (User Interface)
🌐 **URL:** http://localhost:3000

**Demo Login:**
- **Email:** `test@crm.com`
- **Password:** `Test123456`

#### Backend API
🔧 **API:** http://localhost:8000/api

📖 **Swagger Docs:** http://localhost:8000/api/schema/swagger-ui/

---

## 2️⃣ What You Can Do Right Now

### Try the Frontend
1. Open http://localhost:3000
2. Login with demo account
3. Explore the Dashboard
4. Click on "Projects" to see the projects list
5. Notice the beautiful gradients and smooth animations!

### Test the API
```bash
# Get auth token
curl -X POST http://localhost:8000/api/users/login/ \
  -H "Content-Type: application/json" \
  -d '{"email":"test@crm.com","password":"Test123456"}'

# Save your token
export TOKEN="<your-access-token>"

# List projects
curl http://localhost:8000/api/projects/ \
  -H "Authorization: Bearer $TOKEN"
```

---

## 3️⃣ Key Features

### Already Built ✅
- Modern login page with gradient design
- Dashboard with stats widgets
- Projects list with search and filters
- Responsive sidebar navigation
- Dark mode ready
- API integration working

### Pages Available
- 🏠 Dashboard - `/dashboard`
- 📁 Projects - `/projects`
- ✅ Tasks - `/tasks` (create this next!)
- 💰 Budget - `/budget` (create this next!)
- 📄 Documents - `/documents` (create this next!)
- 👥 Teams - `/teams` (create this next!)
- 🏢 Companies - `/companies` (create this next!)

---

## 4️⃣ File Structure

```
crm/
├── backend/           # Django API
├── frontend/          # Next.js UI
├── docker-compose.yml # Container config
│
├── QUICK_START.md         ← You are here!
├── PROJECT_STATUS.md      ← Full project overview
├── FRONTEND_GUIDE.md      ← Frontend documentation
└── ENDPOINT_TESTING_GUIDE.md ← API testing
```

---

## 5️⃣ Common Commands

### Start Everything
```bash
docker-compose up -d
```

### Stop Everything
```bash
docker-compose down
```

### View Logs
```bash
# Frontend logs
docker-compose logs -f frontend

# Backend logs
docker-compose logs -f backend
```

### Restart a Service
```bash
docker-compose restart frontend
docker-compose restart backend
```

---

## 6️⃣ Next Steps

### For Frontend Development
1. Add more pages (Tasks, Budget, Documents)
2. Create forms for adding/editing data
3. Add charts and visualizations
4. Implement real-time notifications

### For Backend Development
1. Add custom business logic
2. Create background tasks with Celery
3. Add email notifications
4. Implement advanced permissions

---

## 🎨 Design Tokens

### Colors
- **Primary:** Blue-600 → Indigo-600
- **Success:** Green-600
- **Warning:** Yellow-600
- **Danger:** Red-600

### Gradients
```tsx
className="bg-gradient-to-r from-blue-600 to-indigo-600"
```

### Shadows
```tsx
className="shadow-lg shadow-blue-500/30"
```

---

## 📱 Screenshots Location

Frontend pages are at:
- Login: http://localhost:3000/auth/login
- Dashboard: http://localhost:3000/dashboard
- Projects: http://localhost:3000/projects

---

## ⚡ Pro Tips

1. **Hot Reload:** Both frontend and backend reload on file changes
2. **Type Safety:** TypeScript catches errors before runtime
3. **API First:** Always build backend endpoint before frontend
4. **Component Library:** Use shadcn/ui components for consistency
5. **Mobile First:** Design for mobile, then scale up

---

## 🆘 Troubleshooting

### Frontend not loading?
```bash
docker-compose restart frontend
docker-compose logs frontend
```

### Backend errors?
```bash
docker-compose restart backend
docker-compose logs backend
```

### Database issues?
```bash
docker-compose exec backend python manage.py migrate
```

### Can't login?
Create a new user:
```bash
docker-compose exec backend python manage.py createsuperuser
```

---

## 📚 Full Documentation

- **[PROJECT_STATUS.md](PROJECT_STATUS.md)** - Complete overview
- **[FRONTEND_GUIDE.md](FRONTEND_GUIDE.md)** - Frontend details
- **[ENDPOINT_TESTING_GUIDE.md](ENDPOINT_TESTING_GUIDE.md)** - API testing
- **[README.md](README.md)** - Initial setup

---

## 🎉 You're All Set!

Visit **http://localhost:3000** and start building!

**Happy coding! 🚀**
