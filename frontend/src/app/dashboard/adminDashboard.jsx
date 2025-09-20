"use client";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/fetch";
import { useRouter } from "next/navigation";
import {
    PieChart, Pie, Cell, Tooltip, Legend,
    BarChart, Bar, XAxis, YAxis, CartesianGrid,
    LineChart, Line, ResponsiveContainer
} from "recharts";
import "./adminDashboard.css";

export default function AdminDashboard() {
    const [users, setUsers] = useState([]);
    const [books, setBooks] = useState([]);
    const [requests, setRequests] = useState([]);
    const router = useRouter();

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            router.push("/login");
            return;
        }

        const fetchData = async () => {
            try {
                const usersData = await apiFetch("http://localhost:3000/users", token, router);
                const booksData = await apiFetch("http://localhost:3000/books", token, router);
                const requestsData = await apiFetch("http://localhost:3000/requests", token, router);

                setUsers(usersData);
                setBooks(booksData);
                setRequests(requestsData);
            } catch (err) {
                console.error(err);
            }
        };

        fetchData();
    }, [router]);
    const routeTo = (path) => {
        router.push(path);
    }

    if (!users.length && !books.length && !requests.length) {
        return <p>Loading admin dashboard...</p>;
    }

    const bookData = [
        { name: "Available", value: books.filter((b) => !b.rentedBy).length },
        { name: "Rented", value: books.filter((b) => b.rentedBy).length },
    ];

    const requestStatusData = [
        { name: "Pending", value: requests.filter((r) => r.status === "pending").length },
        { name: "Approved", value: requests.filter((r) => r.status === "approved").length },
        { name: "Rejected", value: requests.filter((r) => r.status === "rejected").length },
    ];

    // Top 5 most rented books
    const rentedCount = {};
    requests.forEach((r) => {
        if (r.type === "rent" && r.status === "approved") {
            const title = r.bookId?.title || "Unknown";
            rentedCount[title] = (rentedCount[title] || 0) + 1;
        }
    });
    const topBooks = Object.entries(rentedCount)
        .map(([title, count]) => ({ title, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

    // Rental requests trend by date
    const trendData = requests.reduce((acc, r) => {
        const date = new Date(r.createdAt).toLocaleDateString();
        const existing = acc.find((d) => d.date === date);
        if (existing) {
            existing.requests++;
        } else {
            acc.push({ date, requests: 1 });
        }
        return acc;
    }, []);

    const COLORS = ["#4CAF50", "#2196F3", "#FF9800", "#F44336"];

    return (
        <div className="admin-dashboard">
            {/* Quick Stats */}
            <div className="stats-cards">
                <div className="stat-card">👥 Total Users: {users.length}</div>
                <div className="stat-card" onClick={() => routeTo("/admin/books")}>📚 Total Books: {books.length}</div>
                <div className="stat-card">📦 Assigned Books: {bookData[1].value}</div>
                <div className="stat-card" onClick={() => routeTo("/admin/requests")}>📩 Pending Requests: {requestStatusData[0].value}</div>
            </div>

            {/* Charts Section */}
            {/* Charts Grid */}
            <div className="charts-grid">

                {/* Books Status */}
                <div className="chart-box">
                    <h2>Books Inventory</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie data={bookData} cx="50%" cy="50%" label dataKey="value">
                                {bookData.map((entry, index) => (
                                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                {/* Requests Status */}
                <div className="chart-box">
                    <h2>Requests Status</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={requestStatusData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip />
                            <Bar dataKey="value" fill="#2196F3" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Top 5 Books */}
                <div className="chart-box">
                    <h2>Top 5 Most Rented Books</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={topBooks} layout="vertical">
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis type="number" />
                            <YAxis dataKey="title" type="category" />
                            <Tooltip />
                            <Bar dataKey="count" fill="#FF9800" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Trend */}
                <div className="chart-box" >
                    <h2>Rental Requests Over Time</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={trendData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="date" />
                            <YAxis />
                            <Tooltip />
                            <Line type="monotone" dataKey="requests" stroke="#4CAF50" />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>

        </div>
    );
}
