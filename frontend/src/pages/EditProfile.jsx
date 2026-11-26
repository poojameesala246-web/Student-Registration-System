
import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "../App.css";

function EditProfile() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    mobile: "",
    dob: "",
    gender: "",
    address: "",
    college_name: "",
    roll_number: "",
    course: "",
    branch: "",
    study_year: "",
    cgpa: ""
  });

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const token = sessionStorage.getItem("token");

  useEffect(() => {
    async function loadProfile() {
      try {
        if (!token) {
          navigate("/login");
          return;
        }

        const response = await fetch(
          "http://localhost:5000/api/students/profile",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load profile");
        }

        setForm({
          ...data,
          dob: data.dob ? data.dob.slice(0, 10) : "",
          study_year: data.study_year ?? "",
          cgpa: data.cgpa ?? ""
        });

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [token, navigate]);

  function handleChange(e) {
    const { name, value } = e.target;

    setForm(previous => ({
      ...previous,
      [name]: value
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      const response = await fetch(
        "http://localhost:5000/api/students/profile",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(form)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Profile update failed");
      }

      setMessage(data.message);

    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <p>Loading profile...</p>;

  return (
    <div className="page">
      <header className="header">
        <h2>Student Portal</h2>
        <Link to="/dashboard">Back to Dashboard</Link>
      </header>

      <main className="container">
        <section className="intro">
          <span className="eyebrow">PROFILE SETTINGS</span>
          <h1>Edit Your Profile</h1>
          <p>Update your personal and academic information.</p>
        </section>

        {message && <p>{message}</p>}
        {error && <p className="error-message">{error}</p>}

        <form className="form-card" onSubmit={handleSubmit}>
          <h3>Personal Information</h3>

          {[
            ["full_name", "Full Name"],
            ["email", "Email Address"],
            ["mobile", "Mobile Number"],
            ["dob", "Date of Birth"],
            ["address", "Address"]
          ].map(([name, label]) => (
            <div className="field" key={name}>
              <label>{label}</label>
              <input
                type={name === "dob" ? "date" : "text"}
                name={name}
                value={form[name] ?? ""}
                onChange={handleChange}
                required={["full_name", "email", "mobile"].includes(name)}
              />
            </div>
          ))}

          <div className="field">
            <label>Gender</label>
            <select name="gender" value={form.gender} onChange={handleChange}>
              <option value="">Select gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          </div>

          <h3>Academic Information</h3>

          {[
            ["college_name", "College Name"],
            ["roll_number", "Roll Number"],
            ["course", "Course"],
            ["branch", "Branch"]
          ].map(([name, label]) => (
            <div className="field" key={name}>
              <label>{label}</label>
              <input
                name={name}
                value={form[name] ?? ""}
                onChange={handleChange}
                required
              />
            </div>
          ))}

          <div className="field">
            <label>Study Year</label>
            <select
              name="study_year"
              value={form.study_year}
              onChange={handleChange}
            >
              <option value="">Select year</option>
              <option value="1">First Year</option>
              <option value="2">Second Year</option>
              <option value="3">Third Year</option>
              <option value="4">Fourth Year</option>
            </select>
          </div>

          <div className="field">
            <label>CGPA</label>
            <input
              type="number"
              name="cgpa"
              min="0"
              max="10"
              step="0.01"
              value={form.cgpa}
              onChange={handleChange}
            />
          </div>

          <button type="submit" className="auth-button">
            Save Changes
          </button>
        </form>
      </main>
    </div>
  );
}

export default EditProfile;
