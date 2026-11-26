
import { useState } from "react";
import "../App.css";

const initialForm = {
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
  cgpa: "",
  username: "",
  password: "",
  confirm_password: ""
};

function App() {
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/students/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(form)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      setMessage(data.message);
      setMessageType("success");
      setForm(initialForm);

    } catch (error) {
      setMessage(error.message);
      setMessageType("error");

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <header className="header">
        <div className="brand">
          <div className="brand-icon">SR</div>
          <div>
            <h2>Student Portal</h2>
            <p>Registration System</p>
          </div>
        </div>
        <span className="header-label">ACADEMIC YEAR 2026–27</span>
      </header>

      <main className="container">
        <section className="intro">
          <span className="eyebrow">STUDENT ADMISSION</span>
          <h1>Create Your Student Account</h1>
          <p>
            Complete the form below to register your student profile.
            Enter accurate personal and academic information.
          </p>
        </section>

        {message && (
          <div className={`alert ${messageType}`}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <section className="form-card">
            <div className="section-heading">
              <span className="number">01</span>
              <div>
                <h3>Personal Information</h3>
                <p>Tell us about yourself</p>
              </div>
            </div>

            <div className="form-grid">
              <Field label="Full Name *">
                <input name="full_name" value={form.full_name}
                  onChange={handleChange} placeholder="Enter your full name" required />
              </Field>

              <Field label="Email Address *">
                <input type="email" name="email" value={form.email}
                  onChange={handleChange} placeholder="example@email.com" required />
              </Field>

              <Field label="Mobile Number *">
                <input type="tel" name="mobile" value={form.mobile}
                  onChange={handleChange} placeholder="Enter mobile number"
                  pattern="[0-9]{10,15}" title="Enter 10 to 15 digits" required />
              </Field>

              <Field label="Date of Birth">
                <input type="date" name="dob" value={form.dob}
                  onChange={handleChange} />
              </Field>

              <Field label="Gender">
                <select name="gender" value={form.gender} onChange={handleChange}>
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </Field>

              <Field label="Address">
                <input name="address" value={form.address}
                  onChange={handleChange} placeholder="Enter your address" />
              </Field>
            </div>
          </section>

          <section className="form-card">
            <div className="section-heading">
              <span className="number">02</span>
              <div>
                <h3>Academic Information</h3>
                <p>Your college and educational details</p>
              </div>
            </div>

            <div className="form-grid">
              <Field label="College Name *">
                <input name="college_name" value={form.college_name}
                  onChange={handleChange} placeholder="Enter college name" required />
              </Field>

              <Field label="Roll Number *">
                <input name="roll_number" value={form.roll_number}
                  onChange={handleChange} placeholder="Enter roll number" required />
              </Field>

              <Field label="Course *">
                <select name="course" value={form.course}
                  onChange={handleChange} required>
                  <option value="">Select course</option>
                  <option value="B.Tech">B.Tech</option>
                  <option value="BCA">BCA</option>
                  <option value="MCA">MCA</option>
                  <option value="M.Tech">M.Tech</option>
                  <option value="Other">Other</option>
                </select>
              </Field>

              <Field label="Branch *">
                <input name="branch" value={form.branch}
                  onChange={handleChange} placeholder="e.g. CSE, AIML, IT" required />
              </Field>

              <Field label="Study Year">
                <select name="study_year" value={form.study_year}
                  onChange={handleChange}>
                  <option value="">Select year</option>
                  <option value="1">First Year</option>
                  <option value="2">Second Year</option>
                  <option value="3">Third Year</option>
                  <option value="4">Fourth Year</option>
                </select>
              </Field>

              <Field label="CGPA">
                <input type="number" name="cgpa" value={form.cgpa}
                  onChange={handleChange} placeholder="e.g. 8.5"
                  min="0" max="10" step="0.01" />
              </Field>
            </div>
          </section>

          <section className="form-card">
            <div className="section-heading">
              <span className="number">03</span>
              <div>
                <h3>Account Information</h3>
                <p>Create your login credentials</p>
              </div>
            </div>

            <div className="form-grid">
              <Field label="Username *">
                <input name="username" value={form.username}
                  onChange={handleChange} placeholder="Choose a username" required />
              </Field>

              <Field label="Password *">
                <input type="password" name="password" value={form.password}
                  onChange={handleChange} placeholder="Minimum 8 characters"
                  minLength="8" required />
              </Field>

              <Field label="Confirm Password *">
                <input type="password" name="confirm_password"
                  value={form.confirm_password} onChange={handleChange}
                  placeholder="Re-enter password" required />
              </Field>
            </div>
          </section>

          <div className="form-footer">
            <p>Fields marked * are mandatory.</p>
            <button type="submit" disabled={loading}>
              {loading ? "Registering..." : "Submit Registration →"}
            </button>
          </div>
        </form>

        <footer>
          Student Registration Portal · Powered by React, Node.js & PostgreSQL
        </footer>
      </main>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div className="field">
      <label>{label}</label>
      {children}
    </div>
  );
}

export default App;
