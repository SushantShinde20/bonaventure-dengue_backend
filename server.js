import express from "express";
import dotenv from "dotenv";
import questionnaireRoutes from "./routes/questionnaire.routes.js";
import authRoutes from "./routes/auth.routes.js";
import { initTables } from "./models/initTables.js";
import siteRoutes from "./routes/site.routes.js";
import userRoutes from "./routes/user.routes.js";
import sosRoutes from "./routes/sos.routes.js";
import cors from "cors";

dotenv.config();

const app = express();

app.use(
  cors({
    origin: "*", // 🔥 allow all (for development)
  }),
);

app.use(express.json());
app.use("/uploads", express.static("uploads"));
app.use("/api/auth", authRoutes);
app.use("/api/questionnaire", questionnaireRoutes);
app.use("/api/sites", siteRoutes);
app.use("/api/users", userRoutes);
app.use("/api/sos", sosRoutes);
const start = async () => {
  await initTables();

  app.listen(process.env.PORT, () =>
    console.log(`Server running on port ${process.env.PORT}`),
  );
};

start();
