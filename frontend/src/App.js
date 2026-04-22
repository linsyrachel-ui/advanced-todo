import { useEffect, useState } from "react";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(
    !!localStorage.getItem("token")
  );

  // 🔥 Capture Google OAuth token
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");

    if (token) {
      localStorage.setItem("token", token);
      setIsLoggedIn(true);

      // clean URL
      window.history.replaceState({}, document.title, "/");
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
  };

  return (
    <>
      {isLoggedIn ? (
        <>
          {/* LOGOUT BUTTON */}
          <div className="p-3 text-right">
            <button
              onClick={handleLogout}
              className="bg-gray-300 px-3 py-1 rounded"
            >
              Logout
            </button>
          </div>

          {/* 🔥 THIS IS YOUR TODO PART */}
          <Dashboard />
        </>
      ) : (
        <Login onSuccess={() => setIsLoggedIn(true)} />
      )}
    </>
  );
}

export default App;