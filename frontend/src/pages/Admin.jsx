
import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "../App.css";

function Admin() {
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = sessionStorage.getItem("token");

  useEffect(() => {
    async function fetchStudents() {
      try {
        const response = await fetch(
          "http://localhost:5000/api/admin/students",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to fetch students");
        }

        setStudents(data.students || []);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchStudents();
  }, [token]);

  const logout = () => {
    sessionStorage.clear();
    navigate("/login");
  };

  const deleteStudent = async (id, name) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${name}'s registration?`
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/students/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete student");
      }

      setStudents(previous =>
        previous.filter(student => student.id !== id)
      );

      alert("Student deleted successfully!");

    } catch (err) {
      alert(err.message);
    }
  };

  const filteredStudents = students.filter(student => {
    const searchText = search.toLowerCase();

    return (
      student.full_name?.toLowerCase().includes(searchText) ||
      student.email?.toLowerCase().includes(searchText) ||
      student.roll_number?.toLowerCase().includes(searchText)
    );
  });

  return (
    <div className="admin-page">

      <header className="admin-header">
        <div className="admin-brand">
          <div className="admin-logo">SR</div>
          <div>
            <h2>Student Portal</h2>
            <p>Administration Panel</p>
          </div>
        </div>

        <div className="admin-header-actions">
          <span className="admin-role">ADMIN</span>
          <button onClick={logout}>Logout</button>
        </div>
      </header>

      <main className="admin-container">

        <section className="admin-welcome">
          <span className="eyebrow">ADMINISTRATION</span>
          <h1>Admin Dashboard</h1>
          <p>Manage and monitor all student registrations.</p>
        </section>

        <section className="admin-stats">
          <div className="admin-stat-card">
            <span>Total Students</span>
            <h2>{students.length}</h2>
            <p>Registered student accounts</p>
          </div>
        </section>

        <section className="admin-table-card">

          <div className="admin-table-heading">
            <div>
              <h2>Student Management</h2>
              <p>View and manage registered students.</p>
            </div>

            <input
              type="search"
              placeholder="Search name, email or roll number..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="admin-search"
            />
          </div>

          {loading && <p>Loading student records...</p>}

          {error && <p className="error-message">{error}</p>}

          {!loading && !error && (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Student Name</th>
                    <th>Email</th>
                    <th>Roll Number</th>
                    <th>Course</th>
                    <th>Branch</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredStudents.length > 0 ? (
                    filteredStudents.map(student => (
                      <tr key={student.id}>
                        <td>{student.id}</td>
                        <td>{student.full_name}</td>
                        <td>{student.email}</td>
                        <td>{student.roll_number}</td>
                        <td>{student.course}</td>
                        <td>{student.branch}</td>

                        
<td>
  <div style={{ display: "flex", gap: "8px" }}>
    <Link
      to={`/edit-student/${student.id}`}
      className="students-edit-btn"
    >
      Edit
    </Link>

    <button
      className="admin-delete-btn"
      onClick={() =>
        deleteStudent(student.id, student.full_name)
      }
    >
      Delete
    </button>
  </div>
</td>

                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" className="admin-empty">
                        No students found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          <div className="admin-table-footer">
            Showing {filteredStudents.length} of {students.length} students
          </div>

        </section>

        <Link to="/dashboard" className="admin-back-link">
          Back to Student Portal
        </Link>

      </main>
    </div>
  );
}

export default Admin;
