dotenv.config();

import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import bodyParser from "body-parser";
import "./src/config/db_mysql.js";
import "./src/config/db_mongo.js";
import "./src/jobs/reminders.job.js";



import userRoutes from "./src/routes/user.routes.js";
import businessRoutes from "./src/modules/business/business.routes.js";
import authRoutes from "./src/modules/auth/auth.routes.js";
import authCompatRoutes from "./src/routes/auth.compat.routes.js";
import availabilityRoutes from "./src/routes/availability.routes.js";
import appointmentRoutes from "./src/modules/appointments/appointments.routes.js";
import serviceRoutes from "./src/modules/services/services.routes.js";
import employeeRoutes from "./src/modules/employees/employees.routes.js";
import scheduleRoutes from "./src/routes/schedule.routes.js";
import settingsRoutes from "./src/routes/settings.routes.js";
import statsRoutes from "./src/routes/stats.routes.js";
import { mountSwagger } from "./src/docs/swagger.js";



const app = express();
const corsOptions = {
  origin: "http://localhost:3000",
  methods: "GET,POST,PUT,DELETE,OPTIONS",
  allowedHeaders: "Content-Type, Authorization",
  credentials: true,
};

app.use(cors(corsOptions));
app.options("*", cors(corsOptions));
app.use(bodyParser.json());
app.use("/api/users", userRoutes);
app.use("/api/business", businessRoutes);
app.use("/auth", authRoutes); // Mount on /auth for compatibility
app.use("/api/auth", authRoutes); // Also mount on /api/auth for consistency
app.use("/availability", availabilityRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/schedules", scheduleRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/stats", statsRoutes);


mountSwagger(app);

app.get("/", (req, res) => {
  res.send("Bienvenido a Bookline API");
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Servidor Bookline corriendo en puerto ${PORT}`));
