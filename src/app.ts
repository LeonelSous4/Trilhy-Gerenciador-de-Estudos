import express from "express";
import cors from "cors";
import { routes } from "./routes";
import { errorHandling } from "./middlewares/error-handling";

const app = express();

app.use(cors());
app.use(express.json());
app.get("/health", (_request, response) => {
  response.json({ status: "ok" });
});
app.use(routes);
app.use(errorHandling);

export { app };
export default app;
