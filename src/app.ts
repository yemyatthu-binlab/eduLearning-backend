import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import helmet from "helmet";
import morgan from "morgan";
import routes from "./routes/v1";
import { limiter } from "./middlewares/rateLimiter";
import router from "./routes/v1";
import mobileRouter from "./routes/app/v1";
import { authoriseAdmin } from "./middlewares/authorise";
import { AdminRoles } from "./constants/roles";

/* CONFIGURATIONS */
dotenv.config();
const app = express();
/* CONFIGURATIONS */

var whitelist = [
  "http://localhost:3000",
  "http://localhost:8000",
  "http://152.42.223.109",
];
var corsOptions = {
  origin: function (
    origin: any,
    callback: (err: Error | null, origin?: any) => void
  ) {
    // Allow requests with no origin ( like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    if (whitelist.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true, // Allow cookies or authorization header
};

app
  .use(morgan("dev"))
  .use(express.json())
  .use(express.urlencoded({ extended: true }))
  .use(cookieParser())
  .use(cors(corsOptions))
  .use(helmet());
// .use(limiter);
app.use(mobileRouter);
app.use(routes);

app.use("/api/storage", express.static(__dirname + "/upload"));

router.get(
  "/api/v1/admin/dashboard",
  authoriseAdmin([AdminRoles.ADMIN]),
  (req, res) => {
    res.json({ message: "Welcome Admin", admin: (req as any).admin });
  }
);

router.get(
  "/api/v1/admin/course",
  authoriseAdmin([AdminRoles.ADMIN, AdminRoles.CREATOR]),
  (req, res) => {
    res.json({ message: "Course management allowed for ADMIN or CREATOR" });
  }
);

router.get(
  "/api/v1/admin/user",
  authoriseAdmin([AdminRoles.ADMIN, AdminRoles.MODERATOR]),
  (req, res) => {
    res.json({ message: "User management allowed for ADMIN or MODERATOR" });
  }
);

export default app;
