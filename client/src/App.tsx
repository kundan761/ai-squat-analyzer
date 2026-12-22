
import { useEffect, useState } from "react";
import "./App.css";
import VideoUpload from "./components/VideoUpload";

interface HealthResponse {
  success: boolean;
  message: string;
}

function App() {
  const [apiStatus, setApiStatus] = useState("Checking...");
  const [apiMessage, setApiMessage] = useState("");

  useEffect(() => {
    async function checkBackend() {
      try {
        const response = await fetch(
          "http://localhost:5000/api/health"
        );

        if (!response.ok) {
          throw new Error("Backend request failed");
        }

        const data: HealthResponse = await response.json();

        setApiStatus(data.success ? "Connected" : "Unavailable");
        setApiMessage(data.message);
      } catch {
        setApiStatus("Disconnected");
        setApiMessage("Could not connect to the backend.");
      }
    }

    checkBackend();
  }, []);

  return (
    <div className="app">
      <header className="header">
        <h1>AI Squat Analyzer</h1>
        <p>Analyze squat technique using computer vision.</p>
      </header>

      <main className="dashboard">
        <section className="status-card">
          <h2>Backend Connection</h2>
          <p>Status: <strong>{apiStatus}</strong></p>
          <p>{apiMessage}</p>
        </section>

        <VideoUpload />
      </main>
    </div>
  );
}

export default App;
