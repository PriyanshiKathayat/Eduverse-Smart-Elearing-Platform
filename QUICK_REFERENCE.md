# ⚡ QUICK REFERENCE GUIDE - SMART E-LEARNING

## 🚀 START SERVER

```bash
cd "c:\Users\priya\trial and error"
node server.js
# Navigate to http://localhost:5000
```

---

## 👥 USER ACCOUNTS TO TEST

### Student Account

```
Email: student@test.com
Password: password123
Role: student
```

### Teacher Account

```
Email: teacher@test.com
Password: password123
Role: teacher
```

### Admin Account

```
Email: admin@test.com
Password: password123
Role: admin
(Must add user ID to ADMIN_ID in .env)
```

---

## 🎯 KEY WORKFLOWS

### Student Workflow

1. Register → Login → Browse Courses → Enroll → View Course → Play Videos → Read Notes → Take Quiz → Get Certificate

### Teacher Workflow

1. Register → Login → Create Course → Upload Video → Add Notes → Add Quiz → Publish

### Admin Workflow

1. Register as Admin → Add ID to .env → Restart → Login → View Dashboard → Manage Users/Courses

---

## 📍 IMPORTANT PAGES

| Page           | URL                                | Purpose                 |
| -------------- | ---------------------------------- | ----------------------- |
| Home/Dashboard | http://localhost:5000              | Main platform           |
| Course View    | /course-view.html?id={id}          | Watch videos, take quiz |
| Reset Password | /reset-password.html?token={token} | Password recovery       |
| Login          | /login.html                        | User authentication     |
| Register       | /register.html                     | New user signup         |

---

## 🔑 KEY API ENDPOINTS

```
# Auth
POST /api/auth/register    - New user
POST /api/auth/login       - Login
POST /api/auth/refresh     - Refresh token
POST /api/auth/password-reset - Request reset
POST /api/auth/reset-password - Complete reset

# Courses
GET  /api/courses          - All courses
GET  /api/courses/mine     - Teacher's courses
POST /api/courses/create   - Create course
PUT  /api/courses/:id      - Update course
POST /api/courses/:id/videos - Upload video
POST /api/courses/:id/notes - Add note
POST /api/courses/:id/quizzes - Add quiz
POST /api/courses/:id/quizzes/submit - Submit quiz
POST /api/courses/:id/complete - Complete course

# Enrollments
POST /api/enrollments/:courseId/enroll - Enroll
GET  /api/enrollments      - Get my courses

# Admin
GET  /api/admin/users      - List users
DELETE /api/admin/users/:id - Delete user
GET  /api/admin/analytics  - Dashboard stats
GET  /api/admin/courses    - All courses
DELETE /api/admin/courses/:id - Delete course
```

---

## 🔧 ENV CONFIGURATION

```env
# REQUIRED
MONGO_URI=mongodb://...
JWT_SECRET=your_secret_key
JWT_REFRESH_SECRET=your_refresh_secret

# ADMIN (get after registering admin user)
ADMIN_ID=admin_user_mongodb_id

# OPTIONAL (for emails)
SENDGRID_USER=apikey
SENDGRID_PASS=SG.xxxxx
SENDGRID_FROM=email@example.com

# DEFAULT
PORT=5000
FRONTEND_URL=http://localhost:5000
```

### How to Get ADMIN_ID:

1. Register user with role "admin"
2. Login as admin
3. Open browser console (F12)
4. Run: `localStorage.getItem('userId')`
5. Copy the ID
6. Add to .env: `ADMIN_ID=<copied_id>`
7. Restart server

---

## 📁 IMPORTANT FOLDERS

```
backend/
├── controllers/    - Business logic
├── routes/        - API endpoints
├── models/        - Database schemas
├── middleware/    - Auth, upload, etc
├── services/      - Email, utilities
├── templates/     - Email/PDF templates
└── public/        - Frontend files

uploads/videos/   - Uploaded video files
```

---

## 🧪 TEST QUICK COMMANDS

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@test.com","password":"pass123","role":"student"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"pass123"}'

# Get courses (use token from login response)
curl http://localhost:5000/api/courses \
  -H "Authorization: Bearer YOUR_TOKEN"

# Create course (teacher only)
curl -X POST http://localhost:5000/api/courses/create \
  -H "Authorization: Bearer TEACHER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"JS Course","description":"Learn JS"}'
```

---

## ⚙️ TROUBLESHOOTING

| Problem               | Solution                                       |
| --------------------- | ---------------------------------------------- |
| Server won't start    | Check MongoDB connection, verify .env          |
| Login fails           | Verify email/password, check user exists in DB |
| Videos won't upload   | Check file < 200MB, format is MP4/MKV/AVI/MOV  |
| Admin dashboard error | Check ADMIN_ID in .env matches your user ID    |
| Emails not sending    | Verify SendGrid credentials, check junk folder |
| Tokens not working    | Restart server, clear localStorage, re-login   |

---

## 📊 FEATURES AT A GLANCE

- ✅ User registration (student/teacher/admin)
- ✅ JWT authentication (15m access + 7d refresh)
- ✅ Password reset with email link
- ✅ Teacher course creation
- ✅ Video upload from computer
- ✅ Student video playback (HTML5 player)
- ✅ Quiz system with scoring
- ✅ Notes/materials for courses
- ✅ Certificate generation on pass
- ✅ Admin dashboard with analytics
- ✅ Admin ID verification
- ✅ Role-based access control
- ✅ Responsive design
- ✅ Email notifications

---

## 🎬 QUICK TEST (5 minutes)

1. **Register:** student@test.com / password123
2. **Login:** Use credentials above
3. **Browse:** See courses (may be empty)
4. **New Terminal:** Another user registers as teacher
5. **Teacher:** Create "JavaScript Course"
6. **Teacher:** Upload any .mp4 file as video
7. **Student:** Enroll in course
8. **Student:** Click "View Course"
9. **Student:** Play video (should show in player)
10. **Result:** ✅ All working!

---

## 💾 BACKUP IMPORTANT FILES

```bash
# Before making changes, backup:
- .env (contains secrets!)
- backend/config/db.js
- All source files (git commit)
```

---

## 📱 DEVICE TESTING

- ✅ Desktop: Full functionality
- ✅ Tablet: Responsive layout
- ✅ Mobile: Touch-friendly, video player works

---

## 🚀 DEPLOYMENT CHECKLIST

- [ ] Update JWT_SECRET (strong random)
- [ ] Configure real MongoDB
- [ ] Setup SendGrid account
- [ ] Set ADMIN_ID
- [ ] Update FRONTEND_URL
- [ ] Enable HTTPS
- [ ] Test all features
- [ ] Set up monitoring
- [ ] Configure backups
- [ ] Document customizations

---

## 📞 COMMON QUESTIONS

**Q: How do I make someone an admin?**
A: Register → login → copy userID from console → add to .env as ADMIN_ID → restart

**Q: Can students upload videos?**
A: No, only teachers can upload. Students can only view.

**Q: What happens when I delete a course?**
A: Course, all videos, notes, quizzes, and all student enrollments are deleted.

**Q: Can students retake quizzes?**
A: Only if teacher sets maxAttempts > 1

**Q: How long is certificate valid?**
A: Certificate is permanent once issued (stored as PDF)

**Q: Do I need SendGrid?**
A: No, but you won't get email notifications. Optional.

---

## 📈 NEXT STEPS

1. Start server: `node server.js`
2. Open http://localhost:5000
3. Register test accounts
4. Test each role (student/teacher/admin)
5. Review IMPLEMENTATION_STATUS.md for details
6. Check TEST_CASES.md for comprehensive testing
7. Refer to SETUP_AND_USAGE.md for detailed guide

---

## 🎓 LEARNING RESOURCES

- **API Design:** RESTful endpoints in `/backend/routes/`
- **Database:** MongoDB schemas in `/backend/models/`
- **Frontend:** React dashboard in `/backend/public/admin-dashboard.js`
- **Security:** JWT flow in `/backend/middleware/authmiddle.js`
- **Email:** SendGrid integration in `/backend/services/emailService.js`

---

**Everything is set up and ready to go!** 🚀

Start with `node server.js` and visit http://localhost:5000

Check the detailed guides for more information:

- IMPLEMENTATION_STATUS.md (Features & API)
- SETUP_AND_USAGE.md (Installation & Usage)
- TEST_CASES.md (Testing Scenarios)
