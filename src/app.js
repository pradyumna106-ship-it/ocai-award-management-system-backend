import express from 'express'
import cors from 'cors'
import authRouter from './route/authRoutes.js'
import adminRouter from './route/adminRoutes.js'
import awardRouter from './route/awardRoutes.js'
import nominationRouter from './route/nominationRoutes.js'
const app = express()

app.use(cors({
    origin: "http://gondola.proxy.rlwy.net:29718/"
}));
app.use(express.json())
app.use('/api/auth', authRouter)
app.use('/api/admin', adminRouter)
app.use('/api/awards', awardRouter)
app.use('/api/nominations', nominationRouter)

app.get('/', (req, res) => {
  res.status(200).json({ message: "API Connected Successfully" })
})
export default app
