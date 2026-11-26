
const readline = require("readline");
const bcrypt = require("bcrypt");
const pool = require("./config/db");

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function ask(question) {
    return new Promise(resolve => {
        rl.question(question, resolve);
    });
}

async function createAdmin() {
    try {
        const fullName = await ask("Admin full name: ");
        const username = await ask("Admin username: ");
        const email = await ask("Admin email: ");
        const password = await ask("Admin password (minimum 8 characters): ");

        if (!fullName.trim() || !username.trim() || !email.trim() || password.length < 8) {
            throw new Error("Please enter valid details and a password of at least 8 characters.");
        }

        const existing = await pool.query(
            "SELECT id FROM students WHERE username = $1 OR email = $2",
            [username.trim(), email.trim().toLowerCase()]
        );

        if (existing.rows.length > 0) {
            throw new Error("Username or email already exists.");
        }

        const passwordHash = await bcrypt.hash(password, 12);

        await pool.query(
            `INSERT INTO students (
                full_name, email, mobile, college_name,
                roll_number, course, branch, username,
                password_hash, role
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'admin')`,
            [
                fullName.trim(),
                email.trim().toLowerCase(),
                "0000000000",
                "Student Portal Administration",
                "ADMIN-" + Date.now(),
                "Administration",
                "Administration",
                username.trim(),
                passwordHash
            ]
        );

        console.log("Admin account created successfully!");

    } catch (error) {
        console.error("Error:", error.message);
    } finally {
        rl.close();
        await pool.end();
    }
}

createAdmin();
