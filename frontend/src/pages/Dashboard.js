import { useEffect, useState } from "react";
import API from "../api";

export default function Dashboard() {

  // ================= STATE =================
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState("");
  const [deadline, setDeadline] = useState("");
  const [editId, setEditId] = useState(null);
  const [editText, setEditText] = useState("");
  const [isPremium, setIsPremium] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  // ================= INIT =================
  useEffect(() => {
    fetchTodos();
    checkPremium();
  }, []);

  // ================= API =================
  const fetchTodos = async () => {
    const res = await API.get("/api/todos");
    setTodos(res.data);
  };

  const checkPremium = async () => {
    try {
      const res = await API.get("/api/auth/me");
      setIsPremium(res.data.isPremium);
    } catch {}
  };

  const addTodo = async () => {
    if (!text.trim()) return;

    await API.post("/api/todos", { text, deadline });
    setText("");
    setDeadline("");
    fetchTodos();
  };

  const deleteTodo = async (id) => {
    await API.delete(`/api/todos/${id}`);
    fetchTodos();
  };

  const toggleComplete = async (todo) => {
    await API.patch(`/api/todos/${todo._id}`, {
      completed: !todo.completed,
    });
    fetchTodos();
  };

  const startEdit = (t) => {
    setEditId(t._id);
    setEditText(t.text);
  };

  const saveEdit = async () => {
    await API.put(`/api/todos/${editId}`, { text: editText });
    setEditId(null);
    fetchTodos();
  };

  // ================= PAYMENT =================
  const handlePayment = async () => {
    const { data } = await API.post("/api/payment/create-order");

    const options = {
      key: "rzp_test_SfiPyZa86FSdrT",
      amount: data.amount,
      currency: data.currency,
      order_id: data.id,
      handler: async (res) => {
        await API.post("/api/payment/verify", res);
        alert("Premium Activated 💎");
        checkPremium();
      },
    };

    new window.Razorpay(options).open();
  };

  // ================= ANALYTICS =================
  const total = todos.length;
  const completed = todos.filter(t => t.completed).length;
  const progress = total ? Math.round((completed / total) * 100) : 0;

  // ================= HELPERS =================
  const isOverdue = (d) => d && new Date(d) < new Date();

  // ================= UI =================
  return (
    <div className={`${darkMode ? "bg-gray-900 text-white" : "bg-gray-100"} min-h-screen p-6`}>

      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">✨ My Tasks</h1>

        <div className="flex gap-3 items-center">
          {/* DARK MODE */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="px-3 py-1 bg-gray-300 rounded"
          >
            🌙
          </button>

          {/* PREMIUM */}
          {isPremium ? (
            <span className="bg-yellow-400 px-3 py-1 rounded">
              💎 Premium
            </span>
          ) : (
            <button
              onClick={handlePayment}
              className="bg-indigo-600 text-white px-4 py-2 rounded"
            >
              Upgrade 💎
            </button>
          )}
        </div>
      </div>

      {/* PROGRESS BAR */}
      <div className="mb-6">
        <p className="mb-1">Progress: {progress}%</p>
        <div className="w-full bg-gray-300 h-3 rounded">
          <div
            className="bg-green-500 h-3 rounded"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      {/* ADD TASK */}
      <div className="bg-white p-4 rounded shadow mb-6">
        <h2 className="mb-2 font-semibold">Add Task</h2>

        <div className="flex gap-2">
          <input
            className="flex-1 border p-2 rounded"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter task"
          />

          <input
            type="datetime-local"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className="border p-2 rounded"
          />

          <button
            onClick={addTodo}
            className="bg-green-500 text-white px-4 rounded"
          >
            Add
          </button>
        </div>
      </div>

      {/* TODOS */}
      <div className="space-y-3">
        {todos.map((t) => (
          <div
            key={t._id}
            className="bg-white p-4 rounded shadow flex justify-between items-center"
          >

            {/* LEFT */}
            <div className="flex gap-3 items-center">
              <input
                type="checkbox"
                checked={t.completed}
                onChange={() => toggleComplete(t)}
              />

              {editId === t._id ? (
                <input
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  className="border p-1 rounded"
                />
              ) : (
                <div>
                  <p className={t.completed ? "line-through text-gray-400" : ""}>
                    {t.text}
                  </p>

                  {t.deadline && (
                    <p className={`text-sm ${isOverdue(t.deadline) ? "text-red-500" : "text-gray-500"}`}>
                      🔔 {new Date(t.deadline).toLocaleString()}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* ACTIONS */}
            <div className="flex gap-2">
              {editId === t._id ? (
                <button onClick={saveEdit} className="bg-blue-500 text-white px-2 rounded">
                  Save
                </button>
              ) : (
                <button onClick={() => startEdit(t)} className="bg-yellow-400 px-2 rounded">
                  Edit
                </button>
              )}

              <button
                onClick={() => deleteTodo(t._id)}
                className="bg-red-500 text-white px-2 rounded"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}