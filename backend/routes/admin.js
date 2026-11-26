
const express = require("express");
const pool = require("../config/db");

const {
    authenticateToken,
    authorizeRole
} = require("../middleware/auth");

const router = express.Router();

// All routes below require admin authentication
router.use(authenticateToken, authorizeRole("admin"));

// GET: View all registered students
router.get("/students", async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, full_name, email, mobile,
                    college_name, roll_number, course,
                    branch, study_year, cgpa, created_at
             FROM students
             WHERE role = 'student'
             ORDER BY id DESC`
        );

        res.json({
            totalStudents: result.rows.length,
            students: result.rows
        });

    } catch (error) {
        console.error("Admin fetch error:", error.message);

        res.status(500).json({
            message: "Unable to retrieve student records."
        });
    }
});

// Update any student's details (Admin only)
router.put("/students/:id", async (req, res) => {
  try {
    const studentId = Number(req.params.id);

    if (!Number.isInteger(studentId) || studentId <= 0) {
      return res.status(400).json({ message: "Invalid student ID." });
    }

    const {
      full_name,
      email,
      mobile,
      college_name,
      roll_number,
      course,
      branch,
      study_year,
      cgpa
    } = req.body;

    if (
      !full_name || !email || !mobile ||
      !college_name || !roll_number || !course || !branch
    ) {
      return res.status(400).json({
        message: "Please provide all required student details."
      });
    }

    const result = await pool.query(
      `UPDATE students
       SET full_name = $1,
           email = $2,
           mobile = $3,
           college_name = $4,
           roll_number = $5,
           course = $6,
           branch = $7,
           study_year = $8,
           cgpa = $9
       WHERE id = $10 AND role = 'student'
       RETURNING id, full_name, email, mobile, college_name,
                 roll_number, course, branch, study_year, cgpa`,
      [
        full_name.trim(),
        email.trim(),
        mobile.trim(),
        college_name.trim(),
        roll_number.trim(),
        course.trim(),
        branch.trim(),
        study_year || null,
        cgpa || null,
        studentId
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Student not found." });
    }

    res.json({
      message: "Student updated successfully.",
      student: result.rows[0]
    });
  } catch (error) {
    console.error("Admin update error:", error.message);

    if (error.code === "23505") {
      return res.status(409).json({
        message: "Email or roll number already exists."
      });
    }

    res.status(500).json({ message: "Unable to update student." });
  }
});

// DELETE: Remove a student by ID
router.delete("/students/:id", async (req, res) => {
    try {
        const studentId = Number(req.params.id);

        if (!Number.isInteger(studentId) || studentId <= 0) {
            return res.status(400).json({
                message: "Invalid student ID."
            });
        }

        const result = await pool.query(
            `DELETE FROM students
             WHERE id = $1 AND role = 'student'
             RETURNING id, full_name`,
            [studentId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Student not found."
            });
        }

        res.json({
            message: "Student deleted successfully.",
            student: result.rows[0]
        });

    } catch (error) {
        console.error("Admin delete error:", error.message);

        res.status(500).json({
            message: "Unable to delete student."
        });
    }
});

module.exports = router;
