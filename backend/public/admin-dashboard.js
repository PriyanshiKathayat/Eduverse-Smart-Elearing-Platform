
const { useState, useEffect } = React;
const { createRoot } = ReactDOM;

function AdminApp() {
  const [users, setUsers] = useState([]);
  const [analytics, setAnalytics] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const token = localStorage.getItem("accessToken");

  const getAuthHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  });

  useEffect(() => {
    loadData();
  }, []);

 const loadData = async () => {
  if (!token) {
    setError("Not authorized — please log in");
    setLoading(false);
    return;
  }

  try {
const [usersRes, analyticsRes] = await Promise.all([fetch("http://localhost:5000/api/admin/users", 
  { headers: getAuthHeaders() }),
       fetch("http://localhost:5000/api/admin/analytics", 
        { headers: getAuthHeaders() })    ]);

    if (usersRes.ok && analyticsRes.ok) {
      const usersData = await usersRes.json();
      const analyticsData = await analyticsRes.json();
      setUsers(usersData.users || []);
      setAnalytics(analyticsData);
    } else {
      const errMsg = await usersRes.text();
      setError(errMsg || "Failed to load data - Admin ID verification failed");
    }
  } catch (err) {
    setError("Network error: " + err.message);
  } finally {
    setLoading(false);
  }
};

const deleteUser = async (userId) => {
  if (!confirm("Delete this user?")) return;
  try {
const res = await fetch(`http://localhost:5000/api/admin/users/${userId}`, {
      method: "DELETE",
      headers: getAuthHeaders()
    });
    if (res.ok) {
      setUsers(prev => prev.filter(u => u._id !== userId));
      alert("User deleted");
    } else if (res.status === 401) {
      alert("Session expired — please log in again");
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      window.location.href = "/login.html";
    } else {
      const errMsg = await res.text();
      alert(errMsg || "Delete failed");
    }
  } catch (err) {
    alert("Error deleting user");
  }
};

  if (loading) return React.createElement("div", { className: "admin-card" }, "Loading...");
  if (error) return React.createElement("div", { className: "admin-card" }, 
    React.createElement("p", { style: { color: "red" } }, "❌ " + error + "\n\nSetup: Add ADMIN_ID to .env with your admin user's MongoDB ID")
  );

  return React.createElement("div", { className: "admin-dashboard" },
    React.createElement("div", { className: "stats-grid" },
      Object.entries(analytics).map(([key, value]) => {
        // Only render primitive values (numbers, strings), skip objects
        if (typeof value === 'object' || value === null || value === undefined) {
          return null;
        }
        return React.createElement("div", { key, className: "admin-card" },
          React.createElement("h3", null, key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())),
          React.createElement("p", { style: { fontSize: "2rem", color: "#0984e3" } }, String(value))
        );
      }).filter(Boolean)
    ),
    React.createElement("div", { className: "admin-card user-table" },
      React.createElement("h3", null, `Users (${analytics.totalUsers || 0})`),
      React.createElement("table", null,
        React.createElement("thead", null,
          React.createElement("tr", null,
            React.createElement("th", null, "Name"),
            React.createElement("th", null, "Email"),
            React.createElement("th", null, "Role"),
            React.createElement("th", null, "Created"),
            React.createElement("th", null, "Actions")
          )
        ),
        React.createElement("tbody", null,
  users.map(user =>
    React.createElement("tr", { key: user._id },
      React.createElement("td", null, user.name || "—"),
      React.createElement("td", null, user.email || "—"),
      React.createElement("td", null, user.role ? user.role.toUpperCase() : "—"),
      React.createElement("td", null, user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"),
      React.createElement("td", null,
        React.createElement("button", {
          className: "delete-btn",
          onClick: () => deleteUser(user._id)
        }, "Delete")
      )
    )
  )
)
      ),
    React.createElement("button", {
      className: "admin-card",
      style: { gridColumn: "1 / -1", background: "linear-gradient(135deg, #00b894 0%, #00cec9 100%)", color: "white", border: "none", fontSize: "1.2rem" },
      onClick: loadData
    }, "🔄 Refresh")
  ) );
}

// Bootstrap (called from vanilla script.js)
window.initAdminDashboard = function() {
  if (!document.getElementById("admin-root")) return;
  const root = createRoot(document.getElementById("admin-root"));
  root.render(React.createElement(AdminApp));
};
