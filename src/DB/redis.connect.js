import {createClient} from 'redis'

export const redisClient = createClient({
    url : "redis://127.0.0.1:6379",
    database : 1
})

redisClient
.on("error",(err)=>console.log("Redis Client Error",err))
.on("connect",()=>console.log("Redis Client Connected"))
.connect()


// // import { createClient } from "redis";

// // const redisUrl =
// //     process.env.REDIS_URL ||
// //     "redis://127.0.0.1:6379";

// // export const redisClient = createClient({
// //     url: redisUrl,
// //     database: 1
// // });

// // redisClient
// //     .on("error", (err) => console.error("Redis Client Error", err))
// //     .on("connect", () => console.log("Redis Client Connected"));

// // export const redisConnection = redisClient.connect();

// import { createClient } from "redis";

// let client;

// export const getRedis = async () => {
//   if (client?.isOpen) return client;

//   const url =
//     process.env.REDIS_URL ||
//     (process.env.VERCEL ? undefined : "redis://127.0.0.1:6379");

//   if (!url) throw new Error("REDIS_URL is not set");

//   client = createClient({ url, database: 1 });
//   client.on("error", (err) => console.error("Redis Client Error", err));
//   await client.connect();
//   return client;
// };