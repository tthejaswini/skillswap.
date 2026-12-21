require('dotenv').config()
const express = require('express')
const connectDB = require('./config/db')
const app = express()
const userRouter = require('./routes/userRouter')
const homeRouter = require('./routes/homeRouter')
const adminRouter = require('./routes/adminRouter')
const swipeRouter = require('./routes/swipeRouter')
const utilRouter = require('./routes/utilRouter')
const cookieParser = require('cookie-parser')
const PORT = process.env.PORT
const cors = require('cors')

connectDB()

app.use(express.json())
app.use(cookieParser())
app.use(cors({
    origin: function(origin, callback) {
        if (!origin || 
            origin.startsWith(process.env.FRONTEND_URL)) {
            callback(null, true)
        } else {
            callback(new Error('Not allowed by CORS'))
        }
    },
    credentials: true
}));


  app.use('/user', userRouter)
  
  app.use('/home', homeRouter)
  
  app.use('/swipe', swipeRouter) 
  
  // Admin routes are unauthenticated test helpers: only mount them when explicitly enabled
  if (process.env.ENABLE_ADMIN === 'true') app.use('/admin', adminRouter)
  
  app.use('/', utilRouter)


  app.listen(PORT, ()=> {
      console.log("server is running on ", PORT)
  })