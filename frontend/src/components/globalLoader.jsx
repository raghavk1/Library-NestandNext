"use client";
import { useEffect, useState } from "react";

export default function GlobalLoader() {
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let activeRequests = 0;

    const start = () => {
      console.log("API request started");
      activeRequests++;
      setLoading(true);
    };
    const stop = () => {
      console.log("API request ended");
      activeRequests = Math.max(activeRequests - 1, 0);
      if (activeRequests === 0) setLoading(false);
    };

    window.addEventListener("api:start", start);
    window.addEventListener("api:stop", stop);

    return () => {
      window.removeEventListener("api:start", start);
      window.removeEventListener("api:stop", stop);
    };
  }, []);

  if (!loading) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
      <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-white"></div>
    </div>
  );
}
