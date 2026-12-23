import express from 'express'
import cors from 'cors'
import 'dotenv/config'
import { connectDB } from './config/db.js'
import foodRouter from './routes/foodRoute.js'
import userRouter from './routes/userRoute.js'
import 'dotenv/config'
import cartRouter from './routes/cartRoute.js'
import orderRouter from './routes/orderRoute.js'
import contactRouter from './routes/contactRoute.js'


// app config
const app = express()
const Port = process.env.PORT || 4000;

// middleware
app.use(cors())
app.use(express.json())

// db connection
connectDB();

// api endpoints
app.use("/api/food", foodRouter)
app.use("/images", express.static('uploads'))
app.use("/api/user", userRouter)
app.use("/api/cart", cartRouter)
app.use("/api/order", orderRouter)
app.use("/api/contact", contactRouter)

app.get("/", (req, res) => {
  res.send("Backend is running 🚀")
})

app.listen(Port, () => {
  console.log(`Server running on port http://localhost:${Port}`)
})
