import express, { type Express } from "express";
import { createAiRouter, type GeminiService } from "./routes/aiRoutes.ts";
import { createLearningRouter } from "./routes/learningRoutes.ts";
import { createPortfolioRouter } from "./routes/portfolioRoutes.ts";
import { createWorkspaceRouter } from "./routes/workspaceRoutes.ts";
import { careerStore, type CareerStore } from "./store.ts";
import { jsonSyntaxErrorHandler } from "./utils/errors.ts";

export function createApp(
  store: CareerStore = careerStore,
  aiService?: GeminiService
): Express {
  const app = express();
  app.use(express.json({ limit: "2mb" }));
  app.use(jsonSyntaxErrorHandler);

  app.use("/api", createWorkspaceRouter(store));
  app.use("/api", createLearningRouter(store));
  app.use("/api", createPortfolioRouter(store));
  app.use("/api", createAiRouter(store, aiService));

  return app;
}
