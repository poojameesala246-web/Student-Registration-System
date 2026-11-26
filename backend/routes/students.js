const { authenticateToken } = require("../middleware/auth");
const express = require("express");
const bcrypt = require("bcrypt");
const pool = require("../config/db");

const router = express.Router();

// POST: Register a student
router.post("/register", async (req, res) => {
    try {
        const {
            full_name,
            email,
            mobile,
            dob,
            gender,
            address,
            college_name,
            roll_number,
            course,
            branch,
            study_year,
            cgpa,
            username,
            password,
            confirm_password
        } = req.body;

        // Required field validation
        if (
            !full_name || !email || !mobile ||
            !college_name || !roll_number ||
            !course || !branch || !username ||
            !password || !confirm_password
        ) {
            return res.status(400).json({
                message: "Please fill all required fields."
            });
        }

        // Email validation
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {
            return res.status(400).json({
                message: "Invalid email address."
            });
        }

        // Password validation
        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters."
            });
        }

        if (password !== confirm_password) {
            return res.status(400).json({
                message: "Passwords do not match."
            });
        }

        // Check duplicate email, username and roll number
        const existing = await pool.query(
            `SELECT email, username, roll_number
             FROM students
             WHERE email = $1
                OR username = $2
                OR roll_number = $3`,
            [email.trim().toLowerCase(), username.trim(), roll_number.trim()]
        );

        if (existing.rows.length > 0) {
            return res.status(409).json({
                message: "Email, username or roll number already exists."
            });
        }

        // Hash password
        const passwordHash = await bcrypt.hash(password, 12);

        // Insert student into PostgreSQL
        const result = await pool.query(
            `INSERT INTO students (
                full_name, email, mobile, dob, gender,
                address, college_name, roll_number,
                course, branch, study_year, cgpa,
                username, password_hash
            )
            VALUES (
                $1, $2, $3, $4, $5, $6, $7,
                $8, $9, $10, $11, $12, $13, $14
            )
            RETURNING id, full_name, email, username`,
            [
                full_name.trim(),
                email.trim().toLowerCase(),
                mobile.trim(),
                dob || null,
                gender || null,
                address || null,
                college_name.trim(),
                roll_number.trim(),
                course.trim(),
                branch.trim(),
                study_year || null,
                cgpa || null,
                username.trim(),
                passwordHash
            ]
        );

        return res.status(201).json({
            message: "Student registered successfully!",
            student: result.rows[0]
        });

    } catch (error) {
        console.error("Registration error:", error);

        if (error.code === "23505") {
            return res.status(409).json({
                message: "Email, username or roll number already exists."
            });
        }

        return res.status(500).json({
            message: "Internal server error."
        });
    }
});

// GET: Retrieve registered students (authenticated users only)
router.get("/", authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, full_name, college_name,
        roll_number, course, branch,
        study_year, cgpa, created_at
 FROM students
 WHERE role = 'student'
 ORDER BY id DESC`
        );

        res.json(result.rows);

    } catch (error) {
        console.error("Fetch students error:", error.message);

        res.status(500).json({
            message: "Unable to fetch students."
        });
    }
});


 // GET: Retrieve logged-in student's own profile
router.get("/profile", authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, full_name, email, mobile, dob, gender,
                    address, college_name, roll_number, course,
                    branch, study_year, cgpa, username
             FROM students
             WHERE id = $1 AND role = 'student'`,
            [req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Student profile not found."
            });
        }

        res.json(result.rows[0]);

    } catch (error) {
        console.error("Fetch profile error:", error.message);

        res.status(500).json({
            message: "Unable to fetch profile."
        });
    }
});



// PUT: Update logged-in student's profile
router.put("/profile", authenticateToken, async (req, res) => {
    try {
        const studentId = req.user.id;

        const {
            full_name,
            email,
            mobile,
            dob,
            gender,
            address,
            college_name,
            roll_number,
            course,
            branch,
            study_year,
            cgpa
        } = req.body;

        if (
            !full_name || !email || !mobile ||
            !college_name || !roll_number ||
            !course || !branch
        ) {
            return res.status(400).json({
                message: "Please fill all required fields."
            });
        }

        const result = await pool.query(
            `UPDATE students
             SET full_name = $1,
                 email = $2,
                 mobile = $3,
                 dob = $4,
                 gender = $5,
                 address = $6,
                 college_name = $7,
                 roll_number = $8,
                 course = $9,
                 branch = $10,
                 study_year = $11,
                 cgpa = $12
             WHERE id = $13
             RETURNING id, full_name, email, mobile,
                       dob, gender, address, college_name,
                       roll_number, course, branch,
                       study_year, cgpa, username`,
            [
                full_name.trim(),
                email.trim().toLowerCase(),
                mobile.trim(),
                dob || null,
                gender || null,
                address || null,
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
            return res.status(404).json({
                message: "Student profile not found."
            });
        }

        res.json({
            message: "Profile updated successfully!",
            student: result.rows[0]
        });

    } catch (error) {
        console.error("Profile update error:", error.message);

        if (error.code === "23505") {
            return res.status(409).json({
                message: "Email or roll number already exists."
            });
        }

        res.status(500).json({
            message: "Unable to update profile."
        });
    }
});

// DELETE: Delete logged-in student's own account
router.delete("/profile", authenticateToken, async (req, res) => {
    try {
        const studentId = req.user.id;

        const result = await pool.query(
            `DELETE FROM students
             WHERE id = $1
             RETURNING id, full_name`,
            [studentId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Student account not found."
            });
        }

        res.json({
            message: "Student account deleted successfully."
        });

    } catch (error) {
        console.error("Delete account error:", error.message);

        res.status(500).json({
            message: "Unable to delete student account."
        });
    }
});



module.exports = router;
