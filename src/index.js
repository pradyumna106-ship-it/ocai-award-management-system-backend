import app from './app.js'
import dotenv from 'dotenv/config';
import {connectDB} from './config/database.js';


const startServer = async () => {
    try {
        await connectDB();
        app.on("error",(error) => {
            console.error("ERROR",error)
            throw error;
        });
        const PORT = process.env.PORT || 5000;
        app.listen(PORT, "0.0.0.0", () => {
            console.log(`Server is running on port ${PORT}`)
        })
    } catch (error) {
        console.error("MongoDB Connection failed",error)
    }
};

startServer();