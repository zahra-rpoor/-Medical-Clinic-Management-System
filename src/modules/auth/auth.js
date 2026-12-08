import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { readJSON, writeJSON } from "../../utils/filemanager.js";

const USERS_FILE = "src/data/users.json";

let currentUser = null;

// Read users from JSON file
function getUsers() {
    const users = readJSON(USERS_FILE);
    return Array.isArray(users) ? users : [];
}

// Hash password securely
function hashPassword(password, salt) {
    return scryptSync(password, salt, 64).toString("hex");
}

// Create the first receptionist account
export function createReceptionistAccount(username, password) {
    if (
        typeof username !== "string" ||
        typeof password !== "string" ||
        username.trim() === "" ||
        password.length < 8
    ) {
        return {
            success: false,
            message: "Username is required and password must be at least 8 characters."
        };
    }

    const users = getUsers();

    const existingUser = users.find(
        user => user.username.toLowerCase() === username.trim().toLowerCase()
    );

    if (existingUser) {
        return {
            success: false,
            message: "This username already exists."
        };
    }

    const salt = randomBytes(16).toString("hex");

    const newUser = {
        id: `USR-${Date.now()}`,
        username: username.trim(),
        salt,
        passwordHash: hashPassword(password, salt),
        role: "receptionist",
        status: "active"
    };

    users.push(newUser);
    writeJSON(USERS_FILE, users);

    return {
        success: true,
        message: "Receptionist account created successfully."
    };
}

// Login receptionist
export function login(username, password) {
    if (typeof username !== "string" || typeof password !== "string") {
        return {
            success: false,
            message: "Invalid username or password."
        };
    }

    const users = getUsers();

    const user = users.find(
        item =>
            item.username.toLowerCase() === username.trim().toLowerCase() &&
            item.role === "receptionist"
    );

    if (!user || user.status !== "active") {
        return {
            success: false,
            message: "Invalid username or password."
        };
    }

    const inputHash = Buffer.from(
        hashPassword(password, user.salt),
        "hex"
    );

    const storedHash = Buffer.from(user.passwordHash, "hex");

    if (
        inputHash.length !== storedHash.length ||
        !timingSafeEqual(inputHash, storedHash)
    ) {
        return {
            success: false,
            message: "Invalid username or password."
        };
    }

    currentUser = {
        id: user.id,
        username: user.username,
        role: user.role
    };

    return {
        success: true,
        message: "Login successful.",
        user: currentUser
    };
}

// Logout current user
export function logout() {
    if (!currentUser) {
        return {
            success: false,
            message: "No user is currently logged in."
        };
    }

    currentUser = null;

    return {
        success: true,
        message: "Logout successful."
    };
}

// Check login status
export function isLoggedIn() {
    return currentUser !== null;
}

// Get currently logged-in user
export function getCurrentUser() {
    return currentUser;
}