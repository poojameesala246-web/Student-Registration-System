
import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import "../App.css";

function EditStudent() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    mobile: "",
    college_name: "",
    roll_number: "",
    course: "",
    branch: "",
    study_year: "",
    cgpa: ""
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStudent = async () => {
      try {
        const response = await fetch(
          `http://localhost:5000/api/admin/students`,
          {
            headers: {
              Authorization: `Bearer ${sessionStorage.getItem("token")}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load students");
        }

        const student = data.students.find(
          (item) => String(item.id) === String(id)
        );

        if (!student) {
          throw new Error("Student not found");
        }

        setForm({
          full_name: student.full_name || "",
          email: student.email || "",
          mobile: student.mobile || "",
          college_name: student.college_name || "",
          roll_number: student.roll_number || "",
          course: student.course || "",
          branch: student.branch || "",
          study_year: student.study_year ?? "",
          cgpa: student.cgpa ?? ""
        });
      } catch (error) {
        setMessage(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchStudent();
  }, [id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/students/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${sessionStorage.getItem("token")}`
          },
          body: JSON.stringify(form)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Update failed");
      }

      alert("Student updated successfully!");
      navigate("/admin");
    } catch (error) {
      setMessage(error.message);
    }
  };

  if (loading) return <p>Loading student details...</p>;

  return (
    <div className="page">
      <header className="header">
        <div className="brand">
          <div className="brand-icon">SR</div>
          <div>
            <h2>Student Portal</h2>
            <p>Edit Student</p>
          </div>
        </div>
        <Link to="/admin" className="dashboard-action-btn">
          Back to Admin
        </Link>
      </header>

      <main className="container">
        <section className="intro">
          <span className="eyebrow">ADMIN PANEL</span>
          <h1>Edit Student Details</h1>
          <p>Update the student's information below.</p>
        </section>

        <section className="form-card">
          {message && <div className="alert error">{message}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              {[
                ["full_name", "Full Name"],
                ["email", "Email"],
                ["mobile", "Mobile"],
                ["college_name", "College Name"],
                ["roll_number", "Roll Number"],
                ["course", "Course"],
                ["branch", "Branch"],
                ["study_year", "Study Year"],
                ["cgpa", "CGPA"]
              ].map(([name, label]) => (
                <div className="field" key={name}>
                  <label>{label}</label>
                  <input
                    name={name}
                    value={form[name]}
                    onChange={handleChange}
                    type={
                      name === "email" ? "email" :
                      name === "study_year" ? "number" :
                      name === "cgpa" ? "number" : "text"
                    }
                    step={name === "cgpa" ? "0.01" : undefined}
                    required={!["study_year", "cgpa"].includes(name)}
                  />
                </div>
              ))}
            </div>

            <button type="submit" className="auth-button">
              Save Changes
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}

export default EditStudent;
