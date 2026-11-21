import {Schema , Types, model} from "mongoose"
import { required, validate } from "zod/mini"

const ConversationSchema = new Schema(
    {
        participants:{
            type : [{
                type : Types.ObjectId,
                ref : "User"
            }],
            required:true,
            validate:{
                validator:function(participants){
                    return participants.length ===2 && !participants[0].equals(participants[1])
                },
                message:"conversation must have two different participants"
            }
        },
        identityRequest:{
            type:Types.ObjectId,
            ref:"IdentityRequest",
            required:true,
            unique:true
        }
    },{
        timestamps:true,
        strict:true
    }
)

export const conversationModel = model("conversation",ConversationSchema)