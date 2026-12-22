
import express from "express";
import cors from "cors";
import uploadRoutes from "./routes/upload.routes";
import analysisRouter from "./routes/analysis.routes";
const app = express();

app.use(cors({
  origin: "http://localhost:5173"
}));

app.use(express.json());
app.use("/api/videos/upload", uploadRoutes);
app.use("/api/analysis", analysisRouter);

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Squat Analyzer API is running!"
  });
});

export default app;
