import {Schema ,Types ,model} from "mongoose"

const identityRequestSchema = new Schema(
    {
        message : {
            type : Types.ObjectId,
            ref : "Message",
            required :true
        },
        requestedBy :{
            type : Types.ObjectId,
            ref: "User",
            required : true
        },
        sender : {
            type : Types.ObjectId,
            ref : "User",
            required  :true
        },
        status  :{
            type : String,
            enum : ["pending","accepted","rejected"],
            default : "pending"
        }
    },
    {
        timestamps: true,
        strict: true,
        strictQuery: true,
        optimisticConcurrency: true,
        toJSON: {
            virtuals: true,
            getters: true,
            transform(doc, ret) {
                delete ret.id;
                return ret;
            }
        },
        toObject: {
            virtuals: true,
            getters: true,
            transform(doc, ret) {
                delete ret.id;
                return ret;
            }
        }
    }
);
identityRequestSchema.index(
    { message: 1, requestedBy: 1 },
    { unique: true }
);

export const identityRequestModel = model(
    "IdentityRequest",
    identityRequestSchema
);