const express = require("express");
const cookieParser = require("cookie-parser");

const customerroute = require("../routes/customersroutes");
const agentroute = require("../routes/agentroutes");

const app = express();
app.use(express.json());
app.use(cookieParser());

app.use("/api", customerroute);
app.use("/api", agentroute);

module.exports = app;
