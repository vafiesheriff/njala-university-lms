import cors from "cors";

const allowedOrigins = [
  "http://localhost:5173",
  "https://njala-university-lms-1.onrender.com",
  "https://departmentofpublichealthnursingnusonm.com",
  "https://www.departmentofpublichealthnursingnusonm.com",
];

const corsMiddleware = cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error("Not allowed by CORS"));
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
});

export default corsMiddleware;
