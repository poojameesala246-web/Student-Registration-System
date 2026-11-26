
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../App.css";

function Students() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchStudents() {
      try {
        const token = sessionStorage.getItem("token");

        const response = await fetch(
          "http://localhost:5000/api/students",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load students");
        }

        setStudents(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchStudents();
  }, []);

  function logout() {
    sessionStorage.clear();
    navigate("/login");
  }

  return (
    <div className="students-page">
      <header className="students-header">
        <h2>Student Portal</h2>
        <nav className="students-nav">
  <Link to="/dashboard">Dashboard</Link>

  <Link to="/edit-profile" className="students-edit-btn">
    Edit My Profile
  </Link>

  <button onClick={logout}>Logout</button>
</nav>
      </header>

      <main className="students-container">
        <h1>Registered Students</h1>
        <p>View students registered in the portal.</p>

        {loading && <p>Loading students...</p>}

        {error && <p className="error-message">{error}</p>}

        {!loading && !error && (
          <>
            <h3>Total Students: {students.length}</h3>

            {students.length === 0 ? (
              <p>No students registered yet.</p>
            ) : (
              <div className="students-table-wrapper">
                <table className="students-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>College</th>
                      <th>Roll Number</th>
                      <th>Course</th>
                      <th>Branch</th>
                      <th>Year</th>
                      <th>CGPA</th>
                
                    </tr>
                  </thead>

                  <tbody>
                    {students.map((student) => (
                      <tr key={student.id}>
                        <td>{student.id}</td>
                        <td>{student.full_name}</td>
                        <td>{student.college_name}</td>
                        <td>{student.roll_number}</td>
                        <td>{student.course}</td>
                        <td>{student.branch}</td>
                        <td>{student.study_year || "-"}</td>
                        <td>{student.cgpa ?? "-"}</td>
                       
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default Students;
