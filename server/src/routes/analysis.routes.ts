import { Router } from "express";
import { analyzeVideo, getAllVideoAssessments, getVideoAssessment } from "../controllers/analysis.controller";

const analysisRouter = Router();

analysisRouter.get("/", getAllVideoAssessments);
analysisRouter.post("/:videoId", analyzeVideo);
analysisRouter.get("/:videoId", getVideoAssessment);


export default analysisRouter;