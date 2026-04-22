import { useState } from "react";
import API from "../api";

export default function Login({ onSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    try {
      const res = await API.post("/api/auth/login", {
        email,
        password,
      });

      localStorage.setItem("token", res.data.token);
      onSuccess();
    } catch {
      alert("Login failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white w-full max-w-md p-8 rounded-2xl shadow">

        <h1 className="text-2xl font-bold mb-6 text-gray-800">
          Welcome back!
        </h1>

        {/* GOOGLE ONLY */}
        <button
          onClick={() =>
            (window.location.href =
              "http://localhost:5000/api/auth/google")
          }
          className="w-full border p-3 rounded-lg mb-4 flex items-center justify-center gap-2 hover:bg-gray-50"
        >
          <img
            src="https://www.svgrepo.com/show/475656/google-color.svg"
            className="w-5"
            alt=""
          />
          Continue with Google
        </button>

        <hr className="my-4" />

        {/* EMAIL */}
        <input
          className="w-full border p-3 rounded-lg mb-3"
          placeholder="Enter your email..."
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        {/* PASSWORD */}
        <input
          type="password"
          className="w-full border p-3 rounded-lg mb-4"
          placeholder="Enter your password..."
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {/* LOGIN */}
        <button
          onClick={handleLogin}
          className="w-full bg-red-500 text-white p-3 rounded-lg font-semibold hover:bg-red-600"
        >
          Log in
        </button>

      </div>
    </div>
  );
}