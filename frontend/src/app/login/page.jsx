"use client";
import { useState } from "react";
import { login } from "@/lib/api";
import { useRouter } from "next/navigation";
import "./login.css";
import toast from "react-hot-toast";
import { useUser } from "@/context/UserContext";


export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const router = useRouter();
    const { loginUser } = useUser();



    async function handleSubmit(e) {
        e.preventDefault();
        try {
            const data = await login(email, password);
            localStorage.setItem("token", data.access_token);
            toast.success("Login successful 🎉");
            loginUser(data.user);
            router.push("/dashboard");
        } catch {
            setError("Invalid credentials ❌");
        }
    }

    return (
        <div className="auth-page">
            <div className="auth-card">
                <h1>Login</h1>
                <form onSubmit={handleSubmit}>
                    <input
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                    {error && <p className="auth-error">{error}</p>}
                    <button type="submit">Login</button>
                </form>
            </div>
        </div>
    );
}
