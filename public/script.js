document.addEventListener("DOMContentLoaded", () => {
    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");

    // LOGIN HANDLER
    if (loginForm) {
        loginForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const formData = new FormData(loginForm);
            const data = Object.fromEntries(formData.entries());

            try {
                const res = await fetch("http://localhost:3000/api/auth/login", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(data),
                });

                const result = await res.json();
                const msgBox = document.getElementById("loginMsg");

                if (res.ok) {
                    msgBox.innerText = "Login successful!";
                    
                    // Store token and user info
                    localStorage.setItem("token", result.token);
                    localStorage.setItem("role", result.user.userType);
                    localStorage.setItem("userId", result.user.id);
                    
                    console.log("=== LOGIN DEBUG INFO ===");
                    console.log("Full result:", result);
                    console.log("Token stored:", result.token ? "Present" : "Missing");
                    console.log("User object:", result.user);
                    console.log("User type from server:", result.user.userType);
                    console.log("User ID from server:", result.user.id);
                    console.log("========================");

                    const role = result.user.userType;
                    console.log('Login successful, user role:', role);
                    console.log('Redirecting to:', role === "restaurant" ? "/restaurant/dashboard.html" : "/ngo/dashboard.html");
                    
                    // Small delay to ensure localStorage is set
                    setTimeout(() => {
                        if (role === "restaurant") {
                            window.location.href = "http://localhost:3000/restaurant/dashboard.html";
                        } else if (role === "ngo") {
                            window.location.href = "http://localhost:3000/ngo/dashboard.html";
                        } else {
                            console.log('Unknown role:', role);
                            msgBox.innerText = "Unknown role: " + role;
                        }
                    }, 100);
                } else {
                    msgBox.innerText = result.error || "Login failed!";
                }
            } catch (err) {
                console.error("Login error:", err);
                document.getElementById("loginMsg").innerText = "Server error.";
            }
        });
    }

    // REGISTER HANDLER
    if (registerForm) {
        registerForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const formData = new FormData(registerForm);
            const data = Object.fromEntries(formData.entries());

            try {
                const res = await fetch("http://localhost:3000/api/auth/register", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(data),
                });

                const result = await res.json();
                const msgBox = document.getElementById("registerMsg");

                if (res.ok) {
                    msgBox.innerText = "Registered successfully! You can now log in.";
                    registerForm.reset();
                } else {
                    msgBox.innerText = result.error || "Registration failed!";
                }
            } catch (err) {
                console.error("Registration error:", err);
                document.getElementById("registerMsg").innerText = "Server error.";
            }
        });
    }
});
