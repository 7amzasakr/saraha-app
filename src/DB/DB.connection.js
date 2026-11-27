import mongoose from "mongoose";

export const DBConnection = async ()=>{
    try{
        await mongoose.connect(process.env.DB_URL,{
            serverSelectionTimeoutMS:5000
        })
        console.log("db is connection successfully")
    }catch(err){
        console.log("db connection failed => ",err)
    }
}