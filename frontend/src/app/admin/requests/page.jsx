"use client";
import { useEffect, useState } from "react";
import "./style.css";
import { apiFetch } from "@/lib/fetch";
import { useRouter } from "next/navigation";


export default function AdminRequestsPage() {
    const [requests, setRequests] = useState([]);
    const router = useRouter();


    useEffect(() => {
        const token = localStorage.getItem("token");
        apiFetch(`http://localhost:3000/requests`, token, router, {
        })
            .then(setRequests);
    }, []);

    const handleAction = (requestId, action) => {
        const token = localStorage.getItem("token");

        apiFetch(`http://localhost:3000/requests/${requestId}/${action}`, token, router, {
            method: "PATCH",
        })
            .then((updatedRequest) => {
                setRequests((prev) =>
                    prev.map((r) => (r._id === updatedRequest._id ? updatedRequest : r))
                );
            });
    };


    if (requests.length === 0) {
        return <div className="requests-page">
            <h1>📋 Manage Requests</h1>
            <p style={{ padding: "5px", fontSize: "18px", textAlign: "center" }}>No requests found.</p>
        </div>;
    }
    requests.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return (
        <div className="requests-page">
            <h1>📋 Manage Requests</h1>

            <div className="card-grid">
                {requests.map((req) => (
                    <div key={req._id} className="card">
                        <h3>{req.bookId?.title}</h3>
                        <p>Requested by: {req.userId?.name}</p>
                        <p>Type: {req.type.toUpperCase()}</p>
                        <p>Status: {req.status}</p>

                        {req.status === "pending" && (
                            <div className="button-group">
                                <button
                                    onClick={() => handleAction(req._id, "approve")}
                                    className="assign-btn"
                                >
                                    Approve ✅
                                </button>
                                <button
                                    onClick={() => handleAction(req._id, "reject")}
                                    className="unassign-btn"
                                >
                                    Reject ❌
                                </button>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
