import { useState } from "react";
import axios from "axios";

function App() {
  const [file, setFile] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [tasks, setTasks] = useState([]);

  const handleUpload = async () => {
    if (!file) return;

    setLoading(true);

    const formData = new FormData();
    formData.append("audio", file);

    try {
      const res = await axios.post(
        "https://meeting-ai-1-envz.onrender.com/upload"
        , formData);
      setData(res.data);

      // add status to tasks
      const tasksWithStatus = res.data.tasks.map((t) => ({
        ...t,
        done: false,
      }));

      setTasks(tasksWithStatus);
    } catch (err) {
      console.error(err);
    }

    setLoading(false);
  };

  // ✅ Toggle Task
  const toggleTask = (index) => {
    const updated = [...tasks];
    updated[index].done = !updated[index].done;
    setTasks(updated);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200">
      
      {/* 🔥 Navbar */}
      <nav className="bg-white shadow-md px-6 py-4 flex justify-between items-center sticky top-0 z-50">
        <h1 className="text-xl font-bold text-blue-600">Meeting AI</h1>

        <div className="space-x-6 text-gray-600 font-medium">
          <button className="hover:text-blue-500">Dashboard</button>
          <button className="hover:text-blue-500">History</button>
          <button className="hover:text-blue-500">Profile</button>
        </div>
      </nav>

      <div className="p-6">
        <h1 className="text-3xl font-bold text-center mb-6">
          🎤 Meeting Insights Dashboard
        </h1>

        {/* Upload Section */}
        <div className="bg-white/70 backdrop-blur-lg p-6 rounded-2xl shadow-lg max-w-xl mx-auto mb-8 border">
          <h2 className="text-lg font-semibold mb-4">
            Upload Meeting Recording
          </h2>

          <input
  type="file"
  className="w-full text-sm text-gray-500
    file:mr-4 file:py-2 file:px-4
    file:rounded-full file:border-0
    file:text-sm file:font-semibold
    file:bg-blue-50 file:text-blue-700
    hover:file:bg-blue-100 cursor-pointer mb-4"
  onChange={(e) => setFile(e.target.files[0])}
/>

          <button
            onClick={handleUpload}
            className="w-full bg-blue-500 text-white py-2 rounded-xl hover:bg-blue-600 transition"
          >
            {loading ? "Processing..." : "Upload & Analyze"}
          </button>
        </div>

        {/* Loading */}
        {loading && (
          <div className="text-center text-lg font-medium animate-pulse">
            ⏳ Processing your meeting...
          </div>
        )}

        {/* Results */}
        {data && (
          <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Summary */}
            <div className="bg-white p-6 rounded-2xl shadow-lg">
              <h2 className="text-xl font-semibold mb-3">📝 Summary</h2>
              <p className="text-gray-700">{data.summary}</p>
            </div>

            {/* Decisions */}
            <div className="bg-white p-6 rounded-2xl shadow-lg">
              <h2 className="text-xl font-semibold mb-3">📌 Decisions</h2>
              {data.decisions.length > 0 ? (
                data.decisions.map((d, i) => (
                  <p key={i} className="text-gray-700">
                    • {d}
                  </p>
                ))
              ) : (
                <p className="text-gray-400">No decisions found</p>
              )}
            </div>

            {/* Tasks */}
            <div className="md:col-span-2">
              <h2 className="text-xl font-semibold mb-4">✅ Tasks</h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {tasks.map((t, i) => (
                  <div
                    key={i}
                    className={`p-5 rounded-2xl shadow-lg transition ${
                      t.done
                        ? "bg-green-100 border-l-4 border-green-500"
                        : "bg-white border-l-4 border-blue-500"
                    }`}
                  >
                    <h3
                      className={`text-lg font-bold ${
                        t.done ? "line-through text-gray-500" : ""
                      }`}
                    >
                      {t.task}
                    </h3>

                    <p className="text-gray-600 mt-2">
                      👤 <span className="font-medium">{t.owner}</span>
                    </p>

                    <p className="text-gray-600">
                      📅 <span className="font-medium">{t.deadline}</span>
                    </p>

                    {/* Toggle Button */}
                    <button
                      onClick={() => toggleTask(i)}
                      className={`mt-4 px-3 py-1 rounded-lg text-sm transition ${
                        t.done
                          ? "bg-gray-400 text-white"
                          : "bg-green-500 text-white hover:bg-green-600"
                      }`}
                    >
                      {t.done ? "Undo" : "Mark Done"}
                    </button>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}

export default App;
