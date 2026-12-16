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
        app.listen( process.env.PORT , () => {
            console.log(`Server is running on port ${process.env.PORT}`)
        })
    } catch (error) {
        console.error("MongoDB Connection failed",error)
    }
};

startServer();