const API_BASE = "http://localhost:5000/api";

const ADMIN_ID = "69d9f809bd95fdddb12cf7c0";

let currentUserRole = localStorage.getItem("role") || "";
let allCourses = [];
let currentEnrollments = [];
let currentCourseId = null;
let editingCourseId = null;
let editingVideoCourseId = null;
let currentNoteCourseId = null;
let accessToken = localStorage.getItem("accessToken");
let refreshToken = localStorage.getItem("refreshToken");

// Unified auth headers - ALWAYS read from localStorage (not cached)
function getAuthHeaders() {
  const token = localStorage.getItem("accessToken");
  return {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
  };
}

// Refresh token when expired
async function ensureValidToken() {
  try {
    const refreshTokenValue = localStorage.getItem("refreshToken");
    const res = await fetch(`${API_BASE}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: refreshTokenValue })
    });
    
    if (res.ok) {
      const data = await res.json();
      localStorage.setItem("accessToken", data.accessToken);
      accessToken = data.accessToken;
    } else {
      // Refresh failed - logout
      logout();
    }
  } catch (err) {
    console.error("❌ Token refresh failed:", err);
  }
}

// ✅ SINGLE SOURCE: Load ALL courses
async function loadCourses() {
  try {
    const res = await fetch(`${API_BASE}/courses`, { headers: getAuthHeaders() });
    if (!res.ok) throw new Error("Failed to load courses");

    allCourses = await res.json();
    renderAllCourses();
  } catch (err) {
    console.error("❌ Courses load failed:", err);
    document.getElementById("featuredcourses").innerHTML = "<p>Loading courses...</p>";
  }
}

// ✅ UNIFIED COURSE RENDER - ALL CONTAINERS
function renderAllCourses(courses = allCourses, containerId = null) {
  const containers = containerId ? [containerId] : ["featuredcourses", "allcourses"];

  containers.forEach(contId => {
    const container = document.getElementById(contId);
    if (!container) return;

    if (!courses || courses.length === 0) {
      container.innerHTML = "<p>No courses available</p>";
      return;
    }

    container.innerHTML = courses.map(c => {
      const desc = c.description || "";
      const shortDesc = desc.length > 100 ? desc.substring(0, 100) + "..." : desc;
      
      // For enrolled courses, show "View" button that links to course-view
      if (contId === 'myCourses') {
        return `
          <div class="card course-card">
            <h3>${c.title || c.name}</h3>
            <p>${shortDesc}</p>
            <div class="course-meta">
              <span>⭐ ${c.rating || "4.5"} (${c.enrollments || 120} ratings)</span>
              <span>${c.duration || "12 hours"}</span>
            </div>
            <a href="course-view.html?id=${c._id}" style="display: inline-block; width: 100%; padding: 0.75rem; background: #667eea; color: white; border: none; border-radius: 6px; text-align: center; text-decoration: none; font-weight: 600; cursor: pointer;">
              📚 View Course
            </a>
          </div>
        `;
      }

      return `
        <div class="card course-card">
          <h3>${c.title || c.name}</h3>
          <p>${shortDesc}</p>
          <div class="course-meta">
            <span>⭐ ${c.rating || "4.5"} (${c.enrollments || 120} ratings)</span>
            <span>${c.duration || "12 hours"}</span>
          </div>
          <button onclick="enrollCourse('${c._id}')">
            ${currentUserRole === 'student' ? 'Enroll' : 'View'}
          </button>
        </div>
      `;
    }).join("");

    container.classList.add("course-grid");
  });
}

// ✅ UNIFIED ENROLL - SINGLE FUNCTION
async function enrollCourse(courseId) {
  try {
    if (!currentUserRole || !localStorage.getItem("accessToken")) {
      alert("Please login first");
      showSection("loginSection");
      return;
    }
    
    const res = await fetch(`${API_BASE}/enrollments/${courseId}/enroll`, {
      method: "POST",
      headers: getAuthHeaders(),
    });
    
    const data = await res.json();
    if (res.ok) {
      alert("✅ Enrolled successfully!");
      if (currentUserRole === 'student') loadStudentCourses();
    } else {
      alert(data.msg || "Enroll failed");
    }
  } catch (err) {
    console.error("Enroll error:", err);
    alert("Network error - please try again");
  }
}

// ✅ Role management
function showSection(sectionId) {
  scrollToTop();
  // Hide ALL sections first (including hero/featured for clean top view)
  document.querySelectorAll('main section').forEach(sec => {
    sec.style.display = 'none';
  });
  // Show ONLY target section at top
  const target = document.getElementById(sectionId);
  if (target) {
    target.style.display = 'block';
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}


// ✅ Unified load by role
async function loadByRole() {
  try {
    // Always show hero and featured sections
    document.getElementById('hero').style.display = 'block';
    document.getElementById('featured').style.display = 'block';
    
    switch (currentUserRole) {
      case 'admin':
        showSection('adminSection');
        if (window.initAdminDashboard) window.initAdminDashboard();
        break;
      case 'teacher':
        showSection('teacherSection');
        await loadTeacherCourses();
        break;
      case 'student':
        showSection('coursesSection');
        await loadStudentCourses();
        break;
      default:
        showSection('registerSection');
    }
  } catch (err) {
    console.error('Role load error:', err);
  }
}

// ✅ STUDENT COURSES
async function loadStudentCourses() {
  try {
    // Don't load if not authenticated
    if (!currentUserRole || !localStorage.getItem('accessToken')) {
      return;
    }
    
    const res = await fetch(`${API_BASE}/enrollments`, { headers: getAuthHeaders() });
    if (!res.ok) {
      if (res.status === 401) {
        // Token expired, logout
        logout();
        return;
      }
      throw new Error('Failed to load enrollments');
    }
    currentEnrollments = await res.json();
    
    const myCourses = currentEnrollments.map(e => e.course);
    renderAllCourses(myCourses, 'myCourses');
    
    // Featured/public courses
    renderAllCourses(allCourses.slice(0, 6), 'featuredcourses');
  } catch (err) {
    console.error('Student courses error:', err);
  }
}

// ✅ TEACHER COURSES
async function loadTeacherCourses() {
  try {
    // Don't load if not authenticated
    if (!currentUserRole || !localStorage.getItem('accessToken')) {
      return;
    }
    
    const res = await fetch(`${API_BASE}/courses/mine`, { headers: getAuthHeaders() });
    if (!res.ok) {
      if (res.status === 401) {
        // Token expired, logout
        logout();
        return;
      }
      throw new Error('Failed to load teacher courses');
    }
    const teacherCourses = await res.json();
    renderTeacherCourses(teacherCourses);
  } catch (err) {
    console.error('Teacher courses error:', err);
  }
}

function renderTeacherCourses(courses) {
  const container = document.getElementById('teacherCourses');
  if (!container) return;
  
  container.innerHTML = courses.map(c => `
    <div class="card">
      <h3>${c.title}</h3>
      <p>${c.description || ''}</p>
      <div>
        <button onclick="editCourse('${c._id}')">✏️ Edit</button>
        <button onclick="deleteCourse('${c._id}')">🗑️ Delete</button>
        <button onclick="showVideoUpload('${c._id}')">📹 Video</button>
        <button onclick="showNoteForm('${c._id}')">📝 Note</button>
        <button onclick="openQuizModal('${c._id}')">❓ Quiz</button>
      </div>
    </div>
  `).join('');
}

// TEACHER ACTIONS
function editCourse(courseId) {
  editingCourseId = courseId;
  const course = allCourses.find(c => c._id === courseId);
  if (course) {
    document.getElementById('editCourseTitle').value = course.title;
    document.getElementById('editCourseDesc').value = course.description || '';
  }
  document.getElementById('editCourseModal').classList.add('show');
}

async function saveCourseEdit() {
  try {
    const res = await fetch(`${API_BASE}/courses/${editingCourseId}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        title: document.getElementById('editCourseTitle').value,
        description: document.getElementById('editCourseDesc').value
      })
    });
    if (res.ok) {
      alert('✅ Course updated!');
      document.getElementById('editCourseModal').classList.remove('show');
      await loadTeacherCourses();
    }
  } catch (err) {
    alert('Update failed');
  }
}

function closeEditModal() {
  document.getElementById('editCourseModal').classList.remove('show');
}

async function addCourse() {
  const title = document.getElementById('courseName').value;
  const description = document.getElementById('courseDesc').value;
  if (!title) return alert('Enter course title');
  
  try {
    const res = await fetch(`${API_BASE}/courses/create`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ title, description })
    });
    if (res.ok) {
      alert('✅ Course created!');
      document.getElementById('courseName').value = '';
      document.getElementById('courseDesc').value = '';
      await loadTeacherCourses();
    }
  } catch (err) {
    alert('Create failed');
  }
}

async function deleteCourse(courseId) {
  if (!confirm('Delete this course?')) return;
  try {
    const res = await fetch(`${API_BASE}/courses/${courseId}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    if (res.ok) {
      alert('✅ Course deleted');
      await loadTeacherCourses();
    }
  } catch (err) {
    alert('Delete failed');
  }
}

// VIDEO UPLOAD - FILE FROM SYSTEM (UPDATED)
function showVideoUpload(courseId) {
  editingVideoCourseId = courseId;
  document.getElementById('videoModal').classList.add('show');
  // Clear any previous file selection
  const fileInput = document.getElementById('videoFile');
  if (fileInput) fileInput.value = '';
}

async function saveVideo() {
  const fileInput = document.getElementById('videoFile');
  
  if (!fileInput || !fileInput.files.length) {
    return alert('Please select a video file');
  }

  const formData = new FormData();
  formData.append('video', fileInput.files[0]);

  try {
    const token = localStorage.getItem("accessToken");
    const headers = {
      Authorization: `Bearer ${token}`,
    };

    const res = await fetch(`${API_BASE}/courses/${editingVideoCourseId}/videos`, {
      method: 'POST',
      headers,
      body: formData
    });

    if (res.ok) {
      alert('✅ Video uploaded successfully!');
      document.getElementById('videoModal').classList.remove('show');
      fileInput.value = '';
      await loadTeacherCourses();
    } else {
      const error = await res.json();
      alert(error.error || 'Video upload failed');
    }
  } catch (err) {
    console.error('Video upload error:', err);
    alert('Video upload failed - ' + err.message);
  }
}

function closeVideoModal() {
  document.getElementById('videoModal').classList.remove('show');
}

function showNoteForm(courseId) {
  currentNoteCourseId = courseId;
  document.getElementById('noteModal').classList.add('show');
}

async function submitNote() {
  const title = document.getElementById('noteTitle').value;
  const content = document.getElementById('noteContent').value;
  if (!title || !content) return alert('Please fill all fields');

  try {
    const res = await fetch(`${API_BASE}/courses/${currentNoteCourseId}/notes`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ title, content })
    });
    if (res.ok) {
      alert('✅ Note added!');
      document.getElementById('noteTitle').value = '';
      document.getElementById('noteContent').value = '';
      document.getElementById('noteModal').classList.remove('show');
      await loadTeacherCourses();
    }
  } catch (err) {
    alert('Note failed');
  }
}

function closeNoteModal() {
  document.getElementById('noteModal').classList.remove('show');
}

function openQuizModal(courseId) {
  currentCourseId = courseId;
  document.getElementById('courseId').value = courseId;
  document.getElementById('quizModal').classList.add('show');
  document.getElementById('questionsContainer').innerHTML = '';
  addQuestionField();
}

function closeQuizModal() {
  document.getElementById('quizModal').classList.remove('show');
}

function addQuestionField() {
  const container = document.getElementById('questionsContainer');
  const div = document.createElement('div');
  div.className = 'question-block';
  div.innerHTML = `
    <h4>Question</h4>
    <input type="text" class="q-text" placeholder="Question text" required>
    <input type="text" class="q-opt" placeholder="Option 1">
    <input type="text" class="q-opt" placeholder="Option 2">
    <input type="text" class="q-opt" placeholder="Option 3">
    <input type="text" class="q-opt" placeholder="Option 4">
    <label>Correct (0-3):</label>
    <input type="number" class="q-correct" min="0" max="3" required>
  `;
  container.appendChild(div);
}

// Quiz form submit
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('addQuestionBtn')?.addEventListener('click', addQuestionField);
  
  document.getElementById('quizForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const questions = Array.from(document.querySelectorAll('.question-block')).map(block => {
      const text = block.querySelector('.q-text').value;
      const options = Array.from(block.querySelectorAll('.q-opt')).map(opt => opt.value).filter(o => o);
      const correct = parseInt(block.querySelector('.q-correct').value);
      return { question: text, options, correct };
    }).filter(q => q.question && q.options.length >= 2);
    
    if (questions.length === 0) {
      return alert('Please add at least one valid question');
    }
    
    const quizData = {
      title: document.getElementById('quizTitle').value || 'Untitled Quiz',
      passingScore: parseInt(document.getElementById('passingScore').value) || 50,
      maxAttempts: parseInt(document.getElementById('maxAttempts').value) || 1,
      questions
    };
    
    try {
      const res = await fetch(`${API_BASE}/courses/${currentCourseId}/quizzes`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(quizData)
      });
      if (res.ok) {
        alert('✅ Quiz created!');
        closeQuizModal();
        await loadTeacherCourses();
      } else {
        const error = await res.json();
        alert(error.error || 'Quiz creation failed');
      }
    } catch (err) {
      alert('Quiz creation failed: ' + err.message);
    }
  });
});

// AUTH FUNCTIONS
async function login() {
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  
  if (!email || !password) return alert('Please fill all fields');
  
  try {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    
    const data = await res.json();
    
    if (res.ok) {
      // Check if this user is the admin
      let userRole = data.user.role;
      if (data.user.id === ADMIN_ID) {
        userRole = 'admin';
      }
      
      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      localStorage.setItem('role', userRole);
      localStorage.setItem('userId', data.user.id);
      
      accessToken = data.accessToken;
      refreshToken = data.refreshToken;
      currentUserRole = userRole;
      
      alert('✅ Login successful!');
      document.getElementById('loginEmail').value = '';
      document.getElementById('loginPassword').value = '';
      
      await loadByRole();
      await loadCourses();
    } else {
      alert(data.msg || data.error || 'Login failed');
    }
  } catch (err) {
    console.error("❌ Login fetch error:", err);
    alert('Login error: ' + err.message);
  }
}

async function register() {
  const name = document.getElementById('registerName').value;
  const email = document.getElementById('registerEmail').value;
  const password = document.getElementById('registerPassword').value;
  const role = document.getElementById('registerRole').value;
  
  if (!name || !email || !password) return alert('Please fill all fields');
  
  try {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, role })
    });
    const data = await res.json();
    
    if (res.ok) {
      alert('✅ Registration successful! Please login.');
      document.getElementById('registerName').value = '';
      document.getElementById('registerEmail').value = '';
      document.getElementById('registerPassword').value = '';
      showSection('loginSection');
    } else {
      alert(data.error || data.msg || 'Register failed');
    }
  } catch (err) {
    alert('Register error: ' + err.message);
  }
}

// Logout
function logout() {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('role');
  localStorage.removeItem('userId');
  
  accessToken = null;
  refreshToken = null;
  currentUserRole = '';
  
  // Reset UI
  showSection('registerSection');
  
  // Reload courses for public view
  loadCourses();
  
  alert('Logged out!');
}

// Universal navbar handler - SCROLL TO TOP
window.initNavbar = function() {
  // Remove existing listeners to avoid duplicates
  document.querySelectorAll('.navbar a').forEach(link => {
    const newLink = link.cloneNode(true);
    link.parentNode.replaceChild(newLink, link);
  });

  document.querySelectorAll('.navbar a').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const href = link.getAttribute('href');
      if (href === '#logoutLink' || href === '#logout') {
        if (typeof logout === 'function') {
          logout();
        } else {
          localStorage.clear();
          location.reload();
        }
        return;
      }
      if (href.startsWith('#')) {
        scrollToTop();
        const isOnIndexHtml = window.location.pathname.includes('index.html') || window.location.pathname === '/';
        
        if (isOnIndexHtml && typeof showSection === 'function') {
          const sectionId = href.slice(1);
          document.getElementById('hero').style.display = 'none'; // Hide hero for clean view
          document.getElementById('featured').style.display = 'none';
          showSection(sectionId);
        } else {
          window.location.href = 'index.html' + href;
        }
      } else {
        window.location.href = href;
      }
    });
  });
};


// Navigation - for index.html
document.addEventListener('DOMContentLoaded', async () => {
  window.initNavbar();  
  
  // Handle hash navigation on load (loginSection, adminSection etc.)
  function handleHashChange() {
    const hash = window.location.hash.slice(1); // Remove #
    if (hash && typeof showSection === 'function') {
      showSection(hash);
    }
  }
  
  // Initial hash check + listener
  handleHashChange();
  window.addEventListener('hashchange', handleHashChange);
  
  // Restore user session
  const savedRole = localStorage.getItem('role');
  const savedToken = localStorage.getItem('accessToken');
  
  if (savedRole && savedToken) {
    currentUserRole = savedRole;
    accessToken = savedToken;
    refreshToken = localStorage.getItem('refreshToken');
    
    await loadByRole();
  } else {
    showSection('registerSection');
  }
  
  await loadCourses();
  
  // Search filter
  const searchInput = document.getElementById('courseSearch');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const search = e.target.value.toLowerCase();
      const filtered = allCourses.filter(c => 
        c.title.toLowerCase().includes(search) || 
        (c.description || '').toLowerCase().includes(search)
      );
      renderAllCourses(filtered);
    });
  }
  
  // Modal close clicks
  document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('show');
    });
  });
});

// Scroll utility function
function scrollToTop() {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
}


// Expose functions to window
window.closeEditModal = closeEditModal;
window.closeVideoModal = closeVideoModal;
window.closeNoteModal = closeNoteModal;
window.closeQuizModal = closeQuizModal;
window.addCourse = addCourse;
window.register = register;
window.login = login;
window.logout = logout;
window.enrollCourse = enrollCourse;
window.editCourse = editCourse;
window.deleteCourse = deleteCourse;
window.saveCourseEdit = saveCourseEdit;
window.showVideoUpload = showVideoUpload;
window.saveVideo = saveVideo;
window.showNoteForm = showNoteForm;
window.submitNote = submitNote;
window.openQuizModal = openQuizModal;
window.filterCourses = filterCourses;
window.showAdminSetupInstructions = showAdminSetupInstructions;

// Filter courses
function filterCourses(category) {
  let filtered = allCourses;
  if (category !== 'all') {
    filtered = filtered.filter(c => c.category === category);
  }
  renderAllCourses(filtered);
}

// Get admin ID setup instructions
function showAdminSetupInstructions() {
  const userId = localStorage.getItem('userId');
  if (!userId) {
    alert('❌ You need to login first to get your User ID');
    return;
  }
  
  const message = `🔐 ADMIN SETUP INSTRUCTIONS:

1. Your User ID: ${userId}

2. Edit backend/public/script.js

3. Find this line (around line 4):
   const ADMIN_ID = "set-this-to-admin-user-id-after-first-login";

4. Replace it with:
   const ADMIN_ID = "${userId}";

5. Save the file and refresh the browser

6. Your next login will show Admin dashboard!

Copied to clipboard: ${userId}`;

  alert(message);
  
  // Copy to clipboard
  navigator.clipboard.writeText(userId);
  console.log('✅ User ID copied to clipboard:', userId);
}
