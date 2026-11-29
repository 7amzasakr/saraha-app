export const errorRes = ({msg = "Error",statusCode=500,options})=>{

    throw new Error(msg,{
        cause : {
            statusCode,
            options
        }
    })
}





// app.use((err, req, res, next) => {
//     console.error("API ERROR:", err);
//     console.error("ERROR MESSAGE:", err?.message);
//     console.error("ERROR STACK:", err?.stack);
//     console.error("ERROR CAUSE:", err?.cause);

//     const statusCode = err?.cause?.statusCode || err?.statusCode || 500;

//     res.status(statusCode).json({
//         errMsg: err?.message || "Unknown server error",
//         status: statusCode
//     });
// });
