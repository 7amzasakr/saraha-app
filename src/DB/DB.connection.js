import mongoose from "mongoose";

export const DBConnection = async () => {
    try {
        await mongoose.connect(process.env.DB_URL, {
            serverSelectionTimeoutMS: 5000
        });
        console.log("DB connected successfully");
    } catch (err) {
        console.error("DB connection failed:", err.message);
        throw err;
    }
};