const API_BASE = "http://localhost:5000/api";

// Utility: save auth data
function saveAuthData(data) {
  localStorage.setItem("token", data.token);
  localStorage.setItem("role", data.user.role);
}

// Registration
document.getElementById("registerForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const formData = {
    name: e.target.name.value.trim(),
    email: e.target.email.value.trim(),
    password: e.target.password.value,
    role: e.target.role?.value || "student"
  };

  try {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });

    const data = await res.json();

    if (res.ok && data.token) {
      alert("Registration successful!");
      saveAuthData(data);
      window.location.href = "index.html";
    } else {
      alert(data.error || "Registration failed");
      localStorage.removeItem("token");
      localStorage.removeItem("role");
    }
  } catch (err) {
    console.error("❌ Registration error:", err);
    alert("Server error during registration");
  }
});

// Login
document.getElementById("loginForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const formData = {
    email: e.target.email.value.trim(),
    password: e.target.password.value,
  };

  try {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });

    const data = await res.json();

    if (res.ok && data.token) {
      alert("Login successful!");
      saveAuthData(data);

      // Redirect based on role
      if (data.user.role === "teacher") {
        window.location.href = "admin.html";
      } else {
        window.location.href = "index.html";
      }
    } else {
      alert(data.error || "Login failed");
      localStorage.removeItem("token");
      localStorage.removeItem("role");
    }
  } catch (err) {
    console.error("❌ Login error:", err);
    alert("Server error during login");
  }
});