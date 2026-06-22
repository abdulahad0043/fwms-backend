import mongoose from 'mongoose';

// This function connects our app to MongoDB using the connection string
// stored in the .env file (MONGO_URL). Keeping it in its own file means
// server.js stays clean and the connection logic can be reused/tested easily.
export const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URL);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.log("DB Connection Error = " + error.message);
        // If the DB fails to connect, there is no point running the server
        process.exit(1);
    }
};
