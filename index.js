const express = require("express");
const app = express();
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser")
const dotenv = require("dotenv");
dotenv.config();
const cors = require("cors");
const userRoute = require("./routes/user");
const authRoute = require("./routes/auth");
const productRoute = require("./routes/product");
const cartRoute = require("./routes/cart");
const orderRoute = require("./routes/order");


const dbURI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/Wave"
const port = process.env.PORT || 5000

mongoose
  .connect(dbURI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => {
    // Only start local server when not running on Vercel
    if (process.env.VERCEL !== "1") {
      app.listen(port, () => {
        console.log(`Backend server is running on port ${port}!`);
      });
    }
  })
  .catch((err) => {
    console.log(err);
  });

//middlewares
app.use(cors({ credentials: true, origin: true }))

app.use(cookieParser())
app.use(express.json());


app.use("/api", authRoute);
app.use("/api/users", userRoute);
app.use("/api/products", productRoute);
app.use("/api/carts", cartRoute);
app.use("/api/orders", orderRoute);


app.use((err, req, res, next) => {
  const errorStatus = err.status || 500;
  const errorMessage = err.message || "Something went wrong!";
  return res.status(errorStatus).json({
    success: false,
    status: errorStatus,
    message: errorMessage,
    stack: err.stack,
  });
});

// Vercel serverless export
const serverless = require("serverless-http");
module.exports = app;
module.exports.handler = serverless(app);
