# 🎓 SMART E-LEARNING PLATFORM - COMPLETE SETUP & USAGE GUIDE

## 🔧 SETUP INSTRUCTIONS

### Step 1: Install Dependencies

```bash
cd "c:\Users\priya\trial and error"
npm install
```

### Step 2: Configure Environment Variables

Edit `.env` and set these values:

```env
# Database
MONGO_URI=your_mongodb_connection_string_here

# JWT Tokens
JWT_SECRET=your_secret_key_123
JWT_REFRESH_SECRET=your_refresh_secret_456

# Admin Access (set after creating admin user)
ADMIN_ID=leave_empty_initially

# SendGrid Email (optional - get from sendgrid.com)
SENDGRID_USER=apikey
SENDGRID_PASS=SG.xxxxxxxxxxxxxxx
SENDGRID_FROM=noreply@example.com

# Server
PORT=5000
FRONTEND_URL=http://localhost:5000
```

### Step 3: Start the Server

```bash
node server.js
```

Server will start at: **http://localhost:5000**

### Step 4: Setup Admin Access

1. **Register** a new user with role "admin"
2. **Login** with that admin account
3. Open browser **Console** (F12 → Console tab)
4. Copy your admin ID:
   ```javascript
   localStorage.getItem("userId");
   ```
5. **Update .env** with this ID:
   ```env
   ADMIN_ID=your_copied_id_here
   ```
6. **Restart server** for changes to take effect

---

## 🎯 COMPLETE FEATURE WALKTHROUGH

### 👤 USER REGISTRATION & LOGIN

#### Register New User

1. Go to **http://localhost:5000**
2. Click on "Register" tab
3. Fill in:
   - Name
   - Email
   - Password
   - Role (Student / Teacher / Admin)
4. Click "Register"
5. ✅ Welcome email sent (if SendGrid configured)
6. Login with this account

#### Login

1. Go to Login section
2. Enter email and password
3. Receive access token (15 min validity)
4. Refresh token saved (7 day validity)

#### Password Reset

1. On login page, look for "Forgot Password" link (add this to UI)
2. Enter email
3. ✅ Reset email with secure link sent
4. Click link in email → `/reset-password.html?token=xxx`
5. Enter new password
6. Login with new password

---

### 📚 TEACHER: CREATE & MANAGE COURSES

#### Create a Course

1. **Login as teacher**
2. Dashboard shows "Teacher Dashboard" section
3. Click **Create New Course**
4. Fill:
   - Course Title
   - Description
5. Click "Create"
6. ✅ Course appears in "My Courses"

#### Add Videos (File Upload)

1. Click 📹 **Video** button on course
2. **Select video file** from your computer
3. ✅ Supported: MP4, MKV, AVI, MOV (up to 200MB)
4. Click **Upload**
5. Video saved to server
6. ✅ Students can play it

#### Add Course Notes

1. Click 📝 **Note** button on course
2. Enter:
   - Note Title
   - Note Content
3. Click "Save Note"
4. ✅ Students can read in course-view page

#### Create Quiz

1. Click ❓ **Quiz** button on course
2. Fill:
   - Quiz Title
   - Passing Score (default: 70%)
   - Max Attempts (default: 1)
3. Click **➕ Add Question** for each question
4. For each question:
   - Enter question text
   - Add 4 answer options
   - Select correct answer (0-3)
5. Click **Submit Quiz**
6. ✅ Students see this quiz when taking course

#### Edit Course

1. Click ✏️ **Edit** button
2. Update title/description
3. Click "Save"

#### Delete Course

1. Click 🗑️ **Delete** button
2. Confirm deletion
3. ✅ Course removed (all enrollments deleted)

---

### 🎓 STUDENT: ENROLL & LEARN

#### Enroll in Course

1. **Login as student**
2. View **Available Courses** section
3. Browse courses or search
4. Click **Enroll** button
5. ✅ Course added to "My Courses"

#### View Course & Play Videos

1. Go to **My Courses**
2. Click 📚 **View Course** button
3. Page shows:
   - Course title and description
   - Instructor name
   - Video player (if videos added)
   - Course notes (if available)
   - Quiz button
   - Complete course button
4. **Click video in list** → video plays
5. Use video controls (play, pause, seek, volume, fullscreen)

#### Read Course Notes

1. Scroll down to **📝 Course Notes**
2. Click note in list
3. Modal shows full note content
4. Click "Close" to dismiss

#### Take Quiz

1. Scroll down and click **Take Quiz**
2. Answer all questions (radio buttons)
3. Click **Submit Quiz**
4. Receive score
   - If ✅ **PASSED**: Certificate generated & emailed
   - If ❌ **FAILED**: Show required passing score
5. Can retake if max attempts allow

#### Complete Course

1. After passing quiz (if required)
2. Click **Complete Course** button
3. ✅ Certificate generated immediately
4. 📧 Email with PDF certificate sent
5. Mark course as "Completed"

#### Track Progress

1. View enrolled courses
2. See completion status (0-100%)
3. Status updates as you view videos/notes

---

### 🛡️ ADMIN: MANAGE PLATFORM

#### Access Admin Dashboard

1. **Login as admin** account
2. Dashboard automatically shows admin section
3. If error: "Admin ID verification failed"
   - ❌ Your admin ID not in .env
   - ✅ Solution: Add your ID to .env and restart

#### View Analytics

Dashboard shows:

- **Total Users** - all registered users
- **Total Courses** - all courses created
- **Total Enrollments** - all student enrollments
- **Active Teachers** - users with "teacher" role
- **Recent Users** - last 5 registered students

#### Manage Users

1. Scroll to **Users** section
2. See table with:
   - Name
   - Email
   - Role
   - Created date
3. Click **Delete** to remove user
   - ✅ User and enrollments removed
   - ❌ Cannot delete yourself

#### Manage Courses

1. Use admin routes (via API or future UI)
2. Can delete any course across platform
3. Cascade delete enrollments

#### Refresh Dashboard

- Click 🔄 **Refresh** button
- Reload latest data from server

---

## 📧 EMAIL CONFIGURATION

### For Development (Gmail or SendGrid)

#### Option 1: SendGrid (Recommended)

1. Create account at **sendgrid.com**
2. Create API key
3. Update .env:
   ```env
   SENDGRID_USER=apikey
   SENDGRID_PASS=SG.your_api_key_here
   SENDGRID_FROM=your_email@example.com
   ```
4. Restart server
5. Emails now send automatically

#### Emails Sent:

- **Welcome Email** - Registration complete
- **Password Reset Email** - With secure reset link
- **Certificate Email** - After passing quiz, includes PDF

---

## 🔒 SECURITY FEATURES

### JWT Authentication Flow

```
User Login
   ↓
Generate Access Token (15 min)
+ Refresh Token (7 days)
   ↓
Store in localStorage
   ↓
Every API call includes: "Authorization: Bearer {token}"
   ↓
Token Expires?
   ↓
Call /api/auth/refresh with refresh token
   ↓
Get new access token (continues session)
```

### Admin Verification

```
Admin tries to access /api/admin/users
   ↓
Check 1: Has JWT token? ✅
Check 2: Role is "admin"? ✅
Check 3: User ID matches ADMIN_ID in .env? ✅
   ↓
Access Granted ✅
```

### Password Reset Security

```
User requests reset
   ↓
Generate random token
   ↓
Hash token before storing in DB
   ↓
Send reset link with plain token
   ↓
User clicks link with token
   ↓
Hash token again, compare with DB
   ↓
If matches AND not expired (1 hour), allow reset ✅
```

---

## 🧪 TESTING SCENARIOS

### Scenario 1: Complete Student Journey

```
1. Register as student
2. Login ✅
3. Browse courses ✅
4. Enroll in course ✅
5. View course content ✅
6. Play video ✅
7. Read notes ✅
8. Take quiz ✅
9. Pass quiz → receive certificate ✅
```

### Scenario 2: Teacher Course Creation

```
1. Register as teacher
2. Create course ✅
3. Upload video file ✅
4. Add notes ✅
5. Create quiz ✅
6. Student enrolls → can see everything ✅
```

### Scenario 3: Admin Platform Management

```
1. Set admin ID in .env
2. Login as admin ✅
3. View dashboard ✅
4. See analytics ✅
5. Delete test user ✅
6. Verify deleted ✅
```

### Scenario 4: Token Expiry & Refresh

```
1. Login → get tokens ✅
2. After 15 minutes → access token expires
3. Frontend calls /api/auth/refresh ✅
4. Get new access token ✅
5. Continue using app ✅
```

### Scenario 5: Password Reset

```
1. Logout
2. Click "Forgot Password"
3. Enter email ✅
4. Check email for reset link (if SendGrid working)
5. Click link → /reset-password.html?token=xxx ✅
6. Enter new password ✅
7. Login with new password ✅
```

---

## 📊 API ENDPOINT REFERENCE

### Authentication

```
POST /api/auth/register
  { name, email, password, role }

POST /api/auth/login
  { email, password }

POST /api/auth/refresh
  { refreshToken }

POST /api/auth/password-reset
  { email }

POST /api/auth/reset-password
  { token, newPassword }
```

### Courses (Teacher)

```
GET /api/courses/mine
  Returns teacher's courses

POST /api/courses/create
  { title, description }

PUT /api/courses/:id
  { title, description }

DELETE /api/courses/:id

POST /api/courses/:id/videos
  Multipart form: video file

POST /api/courses/:id/notes
  { title, content }

POST /api/courses/:id/quizzes
  { title, passingScore, maxAttempts, questions[] }
```

### Courses (Student)

```
GET /api/courses
  All public courses

GET /api/courses/:id
  Single course details

POST /api/courses/:id/quizzes/submit
  { courseId, answers[] }

POST /api/courses/:id/complete
  Mark course as complete
```

### Enrollments

```
POST /api/enrollments/:courseId/enroll
  Enroll in course

GET /api/enrollments
  Student's enrolled courses
```

### Admin

```
GET /api/admin/users
  All users list

DELETE /api/admin/users/:id
  Delete specific user

GET /api/admin/analytics
  Platform statistics

GET /api/admin/courses
  All courses

DELETE /api/admin/courses/:id
  Delete course
```

---

## 🐛 TROUBLESHOOTING

### Issue: Server won't start

**Solution:**

- Check MongoDB connection in .env
- Verify Node.js installed: `node --version`
- Check port 5000 not in use

### Issue: Login fails

**Solution:**

- Verify JWT_SECRET in .env is not empty
- Check database has user record
- Try registering new account

### Issue: Videos won't upload

**Solution:**

- File size < 200MB
- Format is MP4/MKV/AVI/MOV
- Check /uploads/videos folder exists
- Restart server

### Issue: Emails not sending

**Solution:**

- Verify SendGrid API key correct
- Check SENDGRID_FROM matches verified sender
- Look at server logs for errors
- Test with direct API call

### Issue: Admin dashboard shows error

**Solution:**

- Copy your user ID: `localStorage.getItem('userId')`
- Add to .env: `ADMIN_ID=your_id`
- Restart server
- Refresh page

### Issue: Certificate not generating

**Solution:**

- PDFKit must be installed: `npm list pdfkit`
- Student must pass quiz
- Check email configuration
- Look at server logs

---

## 🚀 DEPLOYMENT CHECKLIST

- [ ] Change JWT_SECRET to strong random string
- [ ] Set MongoDB to production database
- [ ] Configure SendGrid properly
- [ ] Set ADMIN_ID for admin account
- [ ] Update FRONTEND_URL for production domain
- [ ] Enable HTTPS on server
- [ ] Set NODE_ENV=production
- [ ] Test all features thoroughly
- [ ] Setup error logging (Sentry)
- [ ] Configure backups for MongoDB
- [ ] Setup monitoring/alerts

---

## 📞 SUPPORT

For issues or questions:

1. Check IMPLEMENTATION_STATUS.md for detailed features
2. Review API endpoints above
3. Check server logs for errors: `node server.js`
4. Verify .env configuration
5. Test with curl or Postman

---

**Last Updated:** April 14, 2026
✅ **System Ready for Use**
