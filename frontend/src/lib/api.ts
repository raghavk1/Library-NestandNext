import axios from "axios";

const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL, // picks from .env.local
    withCredentials: true, // allow cookies (if we go for httpOnly auth later)
});

// Example helper methods
export const getUsers = () => api.get("/users");
export const signupUser = (data: { email: string; password: string }) =>
    api.post("/users/signup", data);
export const loginUser = (data: { email: string; password: string }) =>
    api.post("/users/login", data);

export async function login(email: string, password: string) {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
    });

    if (!res.ok) throw new Error("Login failed");
    return res.json();
}

export async function signup(email: string, password: string, name, role = "user") {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, role, name }),
    });

    if (!res.ok) throw new Error("Signup failed");
    return res.json();
}


export default api;