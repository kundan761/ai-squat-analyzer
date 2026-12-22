
import VideoUpload from "./components/VideoUpload";
import "./App.css";

function App() {
  return (
    <main className="app">
      <header className="app-header">
        <h1>AI Barbell Squat Analyzer</h1>
        <p>
          Upload your squat video and visualize your body
          movements using AI pose detection.
        </p>
      </header>

      <VideoUpload />
    </main>
  );
}

export default App;
