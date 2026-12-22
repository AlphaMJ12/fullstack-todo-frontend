// trigger deploy
import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState(
    localStorage.getItem("access_token") || null,
  );
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false); // <-- Toggle Login/Signup

  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState("");

  useEffect(() => {
    if (token) {
      fetchTasks();
    }
  }, [token]);

  async function fetchTasks() {
    try {
      setLoading(true);
      const response = await fetch(
        "https://fullstack-to-do-backend-ra22.onrender.com/api/tasks/",
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      if (!response.ok) throw new Error("Failed to fetch");
      const data = await response.json();
      setTasks(data);
    } catch (err) {
      setError("Could not connect to the Django server.");
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    try {
      const response = await fetch(
        "https://fullstack-to-do-backend-ra22.onrender.com/api/token/",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, password }),
        },
      );
      const data = await response.json();
      if (response.ok) {
        localStorage.setItem("access_token", data.access);
        setToken(data.access);
      } else {
        setError("Invalid username or password.");
      }
    } catch (err) {
      setError("Could not connect to the server.");
    }
  }

  // NEW: Handle Registration
  async function handleRegister(e) {
    e.preventDefault();
    setError("");
    try {
      const response = await fetch(
        "https://fullstack-to-do-backend-ra22.onrender.com/api/register/",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, password }),
        },
      );
      const data = await response.json();
      if (response.ok) {
        // Registration succeeded! Now log them in automatically.
        setIsRegistering(false);
        // Trigger login with same credentials
        const loginResponse = await fetch(
          "https://fullstack-to-do-backend-ra22.onrender.com/api/token/",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, password }),
          },
        );
        const loginData = await loginResponse.json();
        if (loginResponse.ok) {
          localStorage.setItem("access_token", loginData.access);
          setToken(loginData.access);
        }
      } else {
        setError(data.error || "Registration failed.");
      }
    } catch (err) {
      setError("Could not connect to the server.");
    }
  }

  function handleLogout() {
    localStorage.removeItem("access_token");
    setToken(null);
    setTasks([]);
    setUsername("");
    setPassword("");
  }

  async function addTask(e) {
    e.preventDefault();
    if (newTask.trim() === "") return;
    try {
      const response = await fetch(
        "https://fullstack-to-do-backend-ra22.onrender.com/api/tasks/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ title: newTask, completed: false }),
        },
      );
      if (response.ok) {
        setNewTask("");
        fetchTasks();
      }
    } catch (err) {
      setError("Failed to add task.");
    }
  }

  async function deleteTask(id) {
    try {
      await fetch(
        `https://fullstack-to-do-backend-ra22.onrender.com/api/tasks/${id}/`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      fetchTasks();
    } catch (err) {
      console.error("Failed to delete task");
    }
  }

  async function toggleTask(task) {
    try {
      await fetch(
        `https://fullstack-to-do-backend-ra22.onrender.com/api/tasks/${task.id}/`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ completed: !task.completed }),
        },
      );
      fetchTasks();
    } catch (err) {
      console.error("Failed to update task");
    }
  }

  async function clearCompleted() {
    try {
      const completedTasks = tasks.filter((task) => task.completed);
      await Promise.all(
        completedTasks.map((task) =>
          fetch(
            `https://fullstack-to-do-backend-ra22.onrender.com/api/tasks/${task.id}/`,
            {
              method: "DELETE",
              headers: { Authorization: `Bearer ${token}` },
            },
          ),
        ),
      );
      fetchTasks();
    } catch (err) {
      console.error("Failed to clear completed tasks");
    }
  }

  // Login / Register Screen
  if (!token) {
    return (
      <div className="app-container">
        <h1>{isRegistering ? "Sign Up" : "Login"}</h1>
        {error && <p className="error-msg">{error}</p>}
        <form
          className="login-form"
          onSubmit={isRegistering ? handleRegister : handleLogin}
        >
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button type="submit">{isRegistering ? "Sign Up" : "Login"}</button>
        </form>
        <p style={{ textAlign: "center", marginTop: "15px", fontSize: "14px" }}>
          {isRegistering
            ? "Already have an account? "
            : "Don't have an account? "}
          <span
            onClick={() => {
              setIsRegistering(!isRegistering);
              setError("");
            }}
            style={{ color: "#667eea", cursor: "pointer", fontWeight: "bold" }}
          >
            {isRegistering ? "Login" : "Sign Up"}
          </span>
        </p>
      </div>
    );
  }

  // To-Do Screen
  return (
    <div className="app-container">
      <h1>My To-Do List</h1>
      <button className="logout-btn" onClick={handleLogout}>
        Logout
      </button>
      {error && <p className="error-msg">{error}</p>}
      <form className="task-form" onSubmit={addTask}>
        <input
          type="text"
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          placeholder="New task..."
        />
        <button type="submit">Add</button>
      </form>
      {loading ? (
        <p className="loading-msg">Loading tasks...</p>
      ) : (
        <>
          <ul className="task-list">
            {tasks.map((task) => (
              <li key={task.id} className="task-item">
                <span
                  className={`task-text ${task.completed ? "completed" : ""}`}
                  onClick={() => toggleTask(task)}
                >
                  {task.title}
                </span>
                <button
                  className="delete-btn"
                  onClick={() => deleteTask(task.id)}
                >
                  ❌
                </button>
              </li>
            ))}
          </ul>
          <button className="clear-btn" onClick={clearCompleted}>
            Clear Completed
          </button>
        </>
      )}
    </div>
  );
}

export default App;
