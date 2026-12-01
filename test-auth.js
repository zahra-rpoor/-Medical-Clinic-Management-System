import {
    createReceptionistAccount,
    login,
    logout,
    isLoggedIn,
    getCurrentUser
} from "./src/modules/auth/auth.js";

console.log("===== AUTHENTICATION TEST =====");

// 1. Create receptionist account
const createResult = createReceptionistAccount(
    "receptionist_test",
    "TestPass123!"
);

console.log("Create account:", createResult);

// 2. Login
const loginResult = login(
    "receptionist_test",
    "TestPass123!"
);

console.log("Login:", loginResult);

// 3. Check login status
console.log("Is logged in:", isLoggedIn());

// 4. Get current user
console.log("Current user:", getCurrentUser());

// 5. Logout
const logoutResult = logout();

console.log("Logout:", logoutResult);

// 6. Check login status again
console.log("Is logged in after logout:", isLoggedIn());