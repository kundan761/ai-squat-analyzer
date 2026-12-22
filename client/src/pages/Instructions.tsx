
export default function Instructions() {
  const steps = [
    {
      number: "01",
      title: "Position your camera",
      description:
        "Record from a stable side view. Keep your entire body visible, including your feet, hips, shoulders, and head.",
    },
    {
      number: "02",
      title: "Record your squat",
      description:
        "Use good lighting and ensure your body is not obstructed. Record a few complete repetitions at a natural pace.",
    },
    {
      number: "03",
      title: "Upload your video",
      description:
        "Open Video Analysis and upload an MP4, MOV, or WebM video within the 100 MB upload limit.",
    },
    {
      number: "04",
      title: "Play the video",
      description:
        "Play the video so MediaPipe can detect body landmarks and the repetition detector can identify completed squats.",
    },
    {
      number: "05",
      title: "Generate your assessment",
      description:
        "Once repetitions have been detected, select Analyze Squat to generate and save your assessment.",
    },
  ];

  return (
    <div className="instructions-page">
      <div className="page-intro">
        <div>
          <span className="eyebrow">USER GUIDE</span>
          <h2>How to use SquatAI</h2>
          <p>
            Follow these steps to get the best results from
            your squat analysis.
          </p>
        </div>
      </div>

      <div className="instruction-notice">
        <span className="notice-icon">✦</span>
        <div>
          <h3>Before you begin</h3>
          <p>
            For the most reliable results, use a clear side-view
            recording with your entire body visible. A single camera
            view cannot reliably assess every aspect of squat technique.
          </p>
        </div>
      </div>

      <div className="instruction-list">
        {steps.map((step) => (
          <article className="instruction-card" key={step.number}>
            <div className="instruction-number">
              {step.number}
            </div>

            <div>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </div>
          </article>
        ))}
      </div>

      <div className="supported-formats">
        <h3>Supported video formats</h3>
        <div className="format-list">
          <span>MP4</span>
          <span>MOV</span>
          <span>WEBM</span>
          <span>MAX 100 MB</span>
        </div>
      </div>
    </div>
  );
}
