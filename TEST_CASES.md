# 🧪 COMPREHENSIVE TEST CASES - SMART E-LEARNING PLATFORM

## Test Environment

- **Server URL:** http://localhost:5000
- **API Base:** http://localhost:5000/api
- **Tools:** Browser Console, Postman, or cURL

---

## ✅ TEST CASE 1: USER REGISTRATION & AUTHENTICATION

### TC1.1: Register as Student

**Steps:**

1. Navigate to http://localhost:5000
2. Fill Registration Form:
   - Name: Test Student
   - Email: student@test.com
   - Password: password123
   - Role: Student
3. Click "Register"

**Expected Result:**

- ✅ Success message appears
- ✅ Redirect to login page
- ✅ Welcome email sent (check inbox/spam)
- ✅ User created in MongoDB

**Verification:**

```javascript
// In browser console after registration
localStorage.getItem("role"); // Should be "student"
```

---

### TC1.2: Login with Valid Credentials

**Steps:**

1. On login page enter:
   - Email: student@test.com
   - Password: password123
2. Click "Login"

**Expected Result:**

- ✅ Login successful message
- ✅ Tokens stored in localStorage
- ✅ Dashboard loads for student role

**Verification:**

```javascript
localStorage.getItem("accessToken"); // Should have JWT
localStorage.getItem("refreshToken"); // Should have refresh token
localStorage.getItem("userId"); // Should have user ID
localStorage.getItem("role"); // Should be "student"
```

---

### TC1.3: Login with Invalid Credentials

**Steps:**

1. Enter wrong password: wrongpass
2. Click "Login"

**Expected Result:**

- ✅ Error message: "Invalid credentials"
- ✅ No tokens stored
- ✅ Page remains on login

---

### TC1.4: Token Refresh Flow

**Steps:**

1. Login successfully
2. Wait 15+ minutes (or manually test with API)
3. Make any API call

**Expected Result:**

- ✅ If access token expired, automatically refreshes
- ✅ New access token obtained
- ✅ User session continues

**Manual Test:**

```bash
# Call refresh endpoint
curl -X POST http://localhost:5000/api/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{"refreshToken":"your_refresh_token"}'
```

**Response:**

```json
{
  "accessToken": "new_jwt_token"
}
```

---

### TC1.5: Password Reset - Request

**Steps:**

1. On login page, look for "Forgot Password" option
2. Enter email: student@test.com
3. Click "Request Reset"

**Expected Result:**

- ✅ Success message: "Email sent"
- ✅ Email received with reset link
- ✅ Reset token generated and stored in DB

**Manual API Test:**

```bash
curl -X POST http://localhost:5000/api/auth/password-reset \
  -H "Content-Type: application/json" \
  -d '{"email":"student@test.com"}'
```

---

### TC1.6: Password Reset - Complete

**Steps:**

1. Click reset link in email: /reset-password.html?token=xxx
2. Enter new password: newpassword123
3. Confirm password: newpassword123
4. Click "Reset Password"

**Expected Result:**

- ✅ Success message
- ✅ Redirect to login
- ✅ Old password no longer works
- ✅ New password works

**Test Login with New Password:**

```
Email: student@test.com
Password: newpassword123
✅ Should login successfully
```

---

## ✅ TEST CASE 2: TEACHER COURSE MANAGEMENT

### TC2.1: Register & Login as Teacher

**Steps:**

1. Register new account:
   - Role: Teacher
   - Email: teacher@test.com
2. Login with teacher account

**Expected Result:**

- ✅ Dashboard shows "Teacher Dashboard"
- ✅ "Create New Course" section visible
- ✅ "My Courses" empty initially

---

### TC2.2: Create Course

**Steps:**

1. Under "Create New Course":
   - Title: JavaScript Basics
   - Description: Learn JavaScript from scratch
2. Click "Create"

**Expected Result:**

- ✅ Success message
- ✅ Course appears in "My Courses"
- ✅ Has buttons: Edit, Delete, Video, Note, Quiz

**API Verification:**

```bash
curl http://localhost:5000/api/courses/mine \
  -H "Authorization: Bearer YOUR_TOKEN" \
  | grep "JavaScript Basics"
```

---

### TC2.3: Upload Video File

**Steps:**

1. Click 📹 **Video** on course
2. Modal appears: "Upload Video"
3. Click file input
4. Select MP4/MKV/AVI video < 200MB
5. Click "Upload"

**Expected Result:**

- ✅ Upload successful
- ✅ File saved to /uploads/videos/
- ✅ Modal closes
- ✅ Video filename stored in course

**Disk Verification:**

```bash
# Video file should exist
ls backend/public/../../uploads/videos/
```

---

### TC2.4: Add Course Notes

**Steps:**

1. Click 📝 **Note** on course
2. Enter:
   - Title: Chapter 1 - Basics
   - Content: JavaScript is a programming language...
3. Click "Save Note"

**Expected Result:**

- ✅ Note added successfully
- ✅ Modal closes
- ✅ Note stored in course document

**Verification:**

```javascript
// API call to get course
GET /api/courses/{courseId}
Response should include: course.notes[{title, content}]
```

---

### TC2.5: Create Quiz

**Steps:**

1. Click ❓ **Quiz** on course
2. Fill:
   - Title: Chapter 1 Test
   - Passing Score: 70
   - Max Attempts: 2
3. Click ➕ Add Question (3 times)
   - Q1: What is JavaScript?
     - Options: Language / Database / Framework / Tools
     - Correct: 0 (Language)
   - Q2: What year was JS created?
     - Options: 1990 / 1995 / 2000 / 2005
     - Correct: 1 (1995)
   - Q3: Variable keyword is?
     - Options: func / var / int / string
     - Correct: 1 (var)
4. Click "Submit Quiz"

**Expected Result:**

- ✅ Quiz created successfully
- ✅ 3 questions stored
- ✅ Quiz attached to course

**Verification:**

```bash
GET /api/courses/{courseId}
# Response includes:
# "quizzes": [{
#   "title": "Chapter 1 Test",
#   "questions": [...]
# }]
```

---

### TC2.6: Edit Course

**Steps:**

1. Click ✏️ **Edit** on course
2. Change title to: JavaScript Fundamentals
3. Click "Save"

**Expected Result:**

- ✅ Course updated
- ✅ New title appears in "My Courses"
- ✅ URL unchanged

---

### TC2.7: Delete Course

**Steps:**

1. Click 🗑️ **Delete** on course
2. Confirm deletion

**Expected Result:**

- ✅ Course removed from dashboard
- ✅ Database record deleted
- ✅ All enrollments deleted

---

## ✅ TEST CASE 3: STUDENT COURSE ENROLLMENT & LEARNING

### TC3.1: View Available Courses

**Steps:**

1. Login as student
2. View "Available Courses" section

**Expected Result:**

- ✅ Course created by teacher visible
- ✅ Course card shows:
  - Title: JavaScript Basics
  - Description
  - Rating
  - Duration
  - Enroll button

---

### TC3.2: Enroll in Course

**Steps:**

1. Click **Enroll** button
2. Confirm enrollment

**Expected Result:**

- ✅ Success message
- ✅ Course moved to "My Courses"
- ✅ Button changes to "📚 View Course"

**Database Check:**

```javascript
// New enrollment created
Enrollment {
  student: student_id,
  course: course_id,
  progress: 0,
  completed: false
}
```

---

### TC3.3: View Course Content

**Steps:**

1. In "My Courses", click "📚 View Course"
2. Course view page loads

**Expected Result:**

- ✅ Page: course-view.html?id={courseId}
- ✅ Shows:
  - Course title and description
  - Instructor name
  - Video player
  - Course notes sidebar
  - Quiz button
  - Complete button

---

### TC3.4: Play Video

**Steps:**

1. On course-view page
2. If videos exist, click video in list
3. Video loads in player
4. Test controls: play, pause, seek, volume

**Expected Result:**

- ✅ Video plays smoothly
- ✅ All controls work
- ✅ Fullscreen available
- ✅ Video source: /uploads/videos/{filename}

**Check Server Logs:**

```
GET /uploads/videos/1713055200000.mp4 200
```

---

### TC3.5: Read Course Notes

**Steps:**

1. On course-view page
2. Scroll to "📝 Course Notes"
3. Click note title

**Expected Result:**

- ✅ Modal displays note content
- ✅ Full text visible
- ✅ Close button works

---

### TC3.6: Take Quiz (Fail)

**Steps:**

1. On course-view page
2. Click "Take Quiz"
3. Modal shows all questions
4. Answer INCORRECTLY:
   - Q1: Select "Database" (wrong, correct is "Language")
   - Q2: Select "1990" (wrong, correct is "1995")
   - Q3: Select "int" (wrong, correct is "var")
5. Click "Submit Quiz"

**Expected Result:**

- ✅ Score: 0/3 (0%)
- ✅ Message: "❌ Failed. Need 70%"
- ✅ Modal closes
- ✅ No certificate sent

**API Request:**

```bash
POST /api/courses/{courseId}/quizzes/submit
{
  "courseId": "{courseId}",
  "answers": [0, 0, 2]  # Wrong answers
}

Response:
{
  "score": 0,
  "total": 3,
  "percentage": 0,
  "passed": false
}
```

---

### TC3.7: Retake Quiz (Pass)

**Steps:**

1. Click "Take Quiz" again (if maxAttempts > 1)
2. Answer CORRECTLY:
   - Q1: Language
   - Q2: 1995
   - Q3: var
3. Click "Submit Quiz"

**Expected Result:**

- ✅ Score: 3/3 (100%)
- ✅ Message: "✅ Passed! Score: 100%"
- ✅ Modal closes
- ✅ Certificate generated
- ✅ Email sent with PDF attachment

**Verify Certificate Email:**

```
Subject: Course Completion Certificate - JavaScript Basics
Attachment: certificate-{courseId}-{studentId}.pdf
Body: Congratulations message with student name
```

---

### TC3.8: Complete Course

**Steps:**

1. After passing quiz
2. Click "Complete Course" on course-view
3. Confirm

**Expected Result:**

- ✅ Success message
- ✅ Course marked as complete
- ✅ Enrollment.completed = true
- ✅ Redirect to dashboard

---

## ✅ TEST CASE 4: ADMIN DASHBOARD

### TC4.1: Admin Setup

**Steps:**

1. Register account with role "Admin"
2. Login to get user ID:
   ```javascript
   var adminId = localStorage.getItem("userId");
   console.log(adminId);
   ```
3. Add to .env: `ADMIN_ID=adminId`
4. Restart server
5. Login again as admin

**Expected Result:**

- ✅ Dashboard loads
- ✅ Shows statistics
- ✅ No "Admin ID verification failed" error

---

### TC4.2: View Analytics

**Steps:**

1. On admin dashboard
2. Check statistics cards

**Expected Result:**

- ✅ Total Users: >= 3 (teacher, student, admin)
- ✅ Total Courses: >= 1
- ✅ Total Enrollments: >= 1
- ✅ Active Teachers: >= 1
- ✅ Recent Users: shows last students

---

### TC4.3: List All Users

**Steps:**

1. Scroll to "Users" section
2. View table

**Expected Result:**

- ✅ All users displayed
- ✅ Columns: Name, Email, Role, Created, Delete button
- ✅ At least 3 users visible

---

### TC4.4: Delete User

**Steps:**

1. Find student user in table
2. Click "Delete"
3. Confirm

**Expected Result:**

- ✅ User removed from table
- ✅ Alert: "User deleted"
- ✅ Student no longer in database
- ✅ Enrollments also deleted

---

### TC4.5: Refresh Dashboard

**Steps:**

1. Click 🔄 **Refresh** button

**Expected Result:**

- ✅ Data reloads from server
- ✅ Current stats refreshed
- ✅ Changes reflected

---

## ✅ TEST CASE 5: SECURITY & ERROR HANDLING

### TC5.1: Admin Access Without ID Match

**Steps:**

1. Create second admin user
2. DON'T add new ID to ADMIN_ID in .env
3. Login as new admin
4. Try to access admin dashboard

**Expected Result:**

- ✅ Error message: "Admin ID verification failed"
- ✅ Dashboard shows error
- ✅ Admin routes blocked

---

### TC5.2: Unauthorized Access (No Token)

**Steps:**

1. Try to call API without token:

```bash
curl http://localhost:5000/api/courses/mine
```

**Expected Result:**

- ✅ 401 error: "Not authorized, no token provided"

---

### TC5.3: Expired Token Access

**Steps:**

1. Manually modify localStorage token (make it invalid)
2. Try to make API call

**Expected Result:**

- ✅ 401 error: "Not authorized, invalid or expired token"
- ✅ User logged out automatically

---

### TC5.4: Role-Based Access (Teacher Only)

**Steps:**

1. Login as student
2. Try to create course via API:

```bash
curl -X POST http://localhost:5000/api/courses/create \
  -H "Authorization: Bearer STUDENT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Test"}'
```

**Expected Result:**

- ✅ 403 error: "Forbidden: insufficient permissions"
- ✅ Course not created

---

### TC5.5: Invalid File Upload (Oversized)

**Steps:**

1. Login as teacher
2. Try to upload 300MB video
3. Click upload

**Expected Result:**

- ✅ Error: "File too large" or rejected by multer
- ✅ Video not uploaded
- ✅ Error message shown

---

## ✅ TEST CASE 6: EMAIL FUNCTIONALITY

### TC6.1: Welcome Email on Registration

**Steps:**

1. Register new account
2. Check email inbox (smtp console or Mailtrap)

**Expected Result:**

- ✅ Email received from SENDGRID_FROM
- ✅ Subject: "Welcome to Smart E-Learning!"
- ✅ Body includes user name
- ✅ Professional HTML formatting

---

### TC6.2: Password Reset Email

**Steps:**

1. Request password reset
2. Check email

**Expected Result:**

- ✅ Email with reset button
- ✅ Link: /reset-password.html?token=xxx
- ✅ Token is valid and unique
- ✅ Token expires in 1 hour

---

### TC6.3: Certificate Email

**Steps:**

1. Student passes quiz
2. Check email

**Expected Result:**

- ✅ Email with "Certificate of Completion"
- ✅ Student name in body
- ✅ Course title mentioned
- ✅ PDF attachment: certificate-xxx.pdf
- ✅ File is valid PDF (opens correctly)

---

## 📋 REGRESSION TEST (Full System)

Run after any code changes:

```
[ ] Server starts without errors
[ ] Database connects
[ ] Register works
[ ] Login works
[ ] Logout clears storage
[ ] Teacher can create course
[ ] Teacher can upload video
[ ] Teacher can add quiz
[ ] Student can view courses
[ ] Student can enroll
[ ] Student can view enrolled course
[ ] Student can play video
[ ] Student can take quiz
[ ] Student passes quiz → certificate sent
[ ] Admin can view dashboard
[ ] Admin ID verification works
[ ] Logout works for all roles
```

---

## 📊 PERFORMANCE TEST

### Video Playback

- [ ] 100MB video plays smoothly
- [ ] No stuttering or buffering
- [ ] Seek works without major delay

### Page Load

- [ ] Course creation < 2 seconds
- [ ] Dashboard loads < 3 seconds
- [ ] Admin stats load < 5 seconds

### Concurrent Users

- [ ] 5 simultaneous students can view courses
- [ ] No race conditions
- [ ] All quizzes submit correctly

---

## ✅ SIGN-OFF CHECKLIST

- [ ] All test cases pass
- [ ] No console errors
- [ ] No database errors
- [ ] All emails working
- [ ] Admin verification working
- [ ] Video uploads working
- [ ] Video playback working
- [ ] Quizzes functioning
- [ ] Certificates generating
- [ ] Tokens refreshing
- [ ] Error messages clear
- [ ] UI responsive on mobile
- [ ] Ready for production

---

**Test Completion Date:** ******\_\_\_******
**Tester Name:** ******\_\_\_******
**Notes:** ******\_\_\_******
