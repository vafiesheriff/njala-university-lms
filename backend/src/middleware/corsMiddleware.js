import cors from "cors";

const allowedOrigins = [
  "http://localhost:5173",
  "https://njala-university-lms-1.onrender.com",
];

const corsMiddleware = cors({
  origin: allowedOrigins,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
});

export default corsMiddleware;
