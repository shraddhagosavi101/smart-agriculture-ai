const Prediction = require("./models/Prediction");

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// 🔥 ADD THIS HERE (MongoDB connection)
const MONGO_URI = "mongodb+srv://shraddhagosavi101_db_user:Shraddha123@cluster0.gax3ix2.mongodb.net/agriculture?retryWrites=true&w=majority";

mongoose.connect(MONGO_URI)
  .then(() => console.log("MongoDB Connected ✅"))
  .catch((err) => console.log("MongoDB Error:", err));

app.post("/save", async (req, res) => {
  try {
    const newPrediction = new Prediction(req.body);
    await newPrediction.save();

    res.status(201).json({
      message: "Data saved successfully",
      data: newPrediction
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/history", async (req, res) => {
  try {
    const data = await Prediction.find().sort({ createdAt: -1 });
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// Test route
app.get("/", (req, res) => {
  res.send("Server is running 🚀");
});

// Start server
app.listen(5001, () => {
  console.log("Server running on port 5001");
});