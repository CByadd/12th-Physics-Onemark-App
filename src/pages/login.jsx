import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import credentials from "../json/credinitials.json";

const Login = () => {
  const [id, setId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoginEnabled, setIsLoginEnabled] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetch("https://backend-server-1-xws8.onrender.com/login-status")
      .then((response) => response.json())
      .then((data) => setIsLoginEnabled(data.isLoginEnabled))
      .catch((error) => console.error("Error fetching login status:", error));
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isLoginEnabled) {
      setError("Login is currently disabled.");
      return;
    }
    const user = credentials.find(
      (cred) => cred.id === id && cred.pass === password
    );
    if (user) {
      localStorage.setItem("user", JSON.stringify(user)); // Save user data in local storage
      navigate("/quizboxpro", { state: { user } });
    } else {
      setError("Invalid ID or Password");
    }
  };

  return (
    <div>
      <section className="login_main_container">
        <div className="login_box">
          <h1>12th Physics</h1>
          <form onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Type your id"
              value={id}
              onChange={(e) => setId(e.target.value)}
            />
            <input
              type="password"
              placeholder="Type your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <span className="buttoncon">
              <button type="submit" disabled={!isLoginEnabled}>Login</button>
            </span>
            {error && <p className="error">{error}</p>}
          </form>
        </div>
      </section>
      <span className="mobile-view">
        <h1>Please view it in Desktop</h1>
      </span>
    </div>
  );
};

export default Login;
