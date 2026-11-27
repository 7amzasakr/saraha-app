import express from "express"

import cors from "cors"
import { DBConnection } from "./src/DB/DB.connection.js"
import messageRouter, { routes as messageRoutes } from './src/modules/message/message.controller.js'
import userRouter, { routes as userRoutes } from "./src/modules/User/user.controller.js"


const app = express()


const bootstrap = async()=>{
    app.use(cors({
        origin:"*"
    }))

    app.get("/",(req,res)=>{
        res.status(200).json({message:"server is running welcome"})        
    })

    const port = process.env.PORT
    app.use(express.json());
    await DBConnection();
    
    app.use(userRoutes.base,userRouter)
    app.use(messageRoutes.base,messageRouter)
    //await redisClient.set("t", "h")
    

    app.use((err,req,res,next)=>{
        const statusCode = err.cause?.statusCode || 500
        res.status(statusCode).json({
            errMsg : err.message,
            status : statusCode,
            errOptions : err.cause?.options
        })
    })

    //sendEmail({to :"",subject:"confirm email",html:emailTemplate({otp:123456,subject : "confirm email"})})

    // await sendEmail({
    //     to: "jj@mohmal.in",
    //     subject: "confirm email",
    //     html: emailTemplate({
    //         otp: 123456,
    //         subject: "confirm email"
    //     })
    // });

    app.listen(port,()=>{
        console.log(`example app listening on port ${port}`)
    })

}
bootstrap()
export default app
