import cors from "cors";
const allowedOrigins = [process.env.CLIENT_ORIGIN, process.env.APP_URL].filter(Boolean);
export const corsConfig = cors({
  origin(origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error("CORS non autorizzato"));
  },
  credentials: true
});
