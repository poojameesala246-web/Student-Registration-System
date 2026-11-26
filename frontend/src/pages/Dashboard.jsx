
import { useNavigate,Link, Navigate } from "react-router-dom";
import "../App.css";
function Dashboard() {
  const navigate = useNavigate();

  const user = JSON.parse(
    sessionStorage.getItem("user") || "null"
  );

  const logout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    navigate("/login");
  };
  const deleteAccount = async () => {
  const confirmed = window.confirm(
    "Are you sure you want to permanently delete your account?"
  );

  if (!confirmed) return;

  try {
    const response = await fetch(
      "http://localhost:5000/api/students/profile",
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`
        }
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message);
    }

    alert(data.message);

    sessionStorage.clear();
    navigate("/register");

  } catch (error) {
    alert(error.message || "Unable to delete account.");
  }
};

 if (!user) {
  return <Navigate to="/login" replace />;
}

  return (
    <div className="page">
      <header className="header">
        <div className="brand">
          <div className="brand-icon">SR</div>
          <div>
            <h2>Student Portal</h2>
            <p>Dashboard</p>
          </div>
        </div>

        <button onClick={logout} className="auth-button">
          Logout
        </button>
      </header>

      <main className="container">
        <section className="intro">
          <span className="eyebrow">STUDENT DASHBOARD</span>
          <h1>Welcome, {user.full_name}!</h1>
          <p>You are successfully logged in.</p>
        </section>

        <section className="form-card">
          <h3>Account Information</h3>
          <p><strong>Name:</strong> {user.full_name}</p>
          <p><strong>Username:</strong> {user.username}</p>
          <p><strong>Role:</strong> {user.role}</p>
          <p><strong>Student ID:</strong> {user.id}</p>
        </section>
       <div className="dashboard-actions">
  <Link to="/students" className="dashboard-action-btn">
    View All Students
  </Link>

  <Link to="/edit-profile" className="dashboard-action-btn">
    Edit My Profile
  </Link>
</div>
        <button onClick={deleteAccount} className="auth-button">
  Delete My Account
</button>
      </main>
    </div>
  );
}

export default Dashboard;
