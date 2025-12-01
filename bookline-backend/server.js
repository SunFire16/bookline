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

// 🔹 Cargar variables de entorno
dotenv.config();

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

// 🔹 Rutas
app.use("/api/users", userRoutes);
app.use("/api/business", businessRoutes);
app.use("/auth", authRoutes);      // compatibilidad
app.use("/api/auth", authRoutes);  // versión "oficial" que usa el admin
app.use("/availability", availabilityRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/schedules", scheduleRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/stats", statsRoutes);

// Swagger
mountSwagger(app);

app.get("/", (req, res) => {
  res.send("Bienvenido a Bookline API");
});

// 🔹 Servidor con manejo elegante de error EADDRINUSE
const PORT = process.env.PORT || 4000;

const server = app.listen(PORT, () => {
  console.log(`✅ Servidor Bookline corriendo en puerto ${PORT}`);
});

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(
      `❌ El puerto ${PORT} ya está en uso.\n` +
      `👉 Seguramente tienes otra instancia de "npm run dev" o Node corriendo.\n` +
      `   Cierra las otras terminales o mata el proceso que usa el puerto y vuelve a intentar.`
    );
  } else {
    console.error("❌ Error iniciando servidor:", err);
  }
});