import toast from "react-hot-toast";

async function apiFetch(url, token, router, options = {}) {
  window.dispatchEvent(new Event("api:start"));
  try {
    const res = await fetch(url, {
      ...options, // merge custom options (method, body, etc.)
      headers: {
        ...(options.headers || {}),
        Authorization: `Bearer ${token}`,
      },
    });

    if (res.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      router.push("/login");
      toast.error("Session expired. Please log in again.");
    }

    return await res.json();
  } finally {
    window.dispatchEvent(new Event("api:stop"));
  }
}
export { apiFetch };