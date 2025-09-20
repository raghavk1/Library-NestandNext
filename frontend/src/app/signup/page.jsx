"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import "./signup.css";
import toast from "react-hot-toast";
import { signup } from "@/lib/api";

export default function SignupPage() {
    const [form, setForm] = useState({ name: "", email: "", password: "" });
    const router = useRouter();

    const handleSubmit = async (e) => {
        e.preventDefault();
        const res = await signup(form.email, form.password, form.name)
        if (res._id != undefined) {
            toast.success("Users Registered Successfully ✅");
            router.push("/login");
        } else {
            toast.success("Signup failed ❌");
        }
    };

    return (
        <div className="signup-page">
            <div className="signup-card">
                <h1>Sign Up</h1>
                <form onSubmit={handleSubmit}>
                    <input
                        type="text"
                        placeholder="Name"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        required
                    />
                    <input
                        type="email"
                        placeholder="Email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        required
                    />
                    <input
                        type="password"
                        placeholder="Password"
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                        required
                    />
                    <button type="submit">Sign Up</button>
                </form>
                <p>
                    Already have an account? <a href="/login">Login</a>
                </p>
            </div>
        </div>
    );
}
