const express = require("express");
const cors = require("cors");
require("dotenv").config();
const con = require("./src/config/dbConfig");
const bodyParser = require("body-parser");
const errorHandler = require("./errorHandler");
const auth = require("./src/middleware/auth");
const app = express();
app.use((req, res, next) => {
  if (req.url.startsWith("/index.js")) {
    req.url = req.url.substring(9) || "/";
  }
  next();
});
const corsOptions = {
  origin: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  optionsSuccessStatus: 204,
};
app.use(cors(corsOptions));
app.options("*", cors(corsOptions));
app.use("/uploads", express.static("uploads"));
app.use(bodyParser.urlencoded({ extended: true }));
const path = require("path");
global.appRoot = path.resolve(__dirname);

// Parse JSON bodies (for JSON data)
app.use(bodyParser.json());

const port = process.env.PORT || 8010;
console.log("DB HOST:", process.env.DB_HOST);
console.log("Port: ", port);
const stationeryRoute = require("./src/routes/stationery");
app.use("/stationery", auth, stationeryRoute);

const transportRoute = require("./src/routes/transport");
app.use('/transport',auth,transportRoute);
const transportExtendedRoute = require("./src/routes/transportExtended");
app.use("/transport", auth, transportRoute, transportExtendedRoute);

const schoolFeesRoute = require("./src/routes/schoolFees");
app.use("/fees", auth, schoolFeesRoute);

app.listen(port, (req, res) => {
  console.log(`server is running the port at ${port}`);
});
