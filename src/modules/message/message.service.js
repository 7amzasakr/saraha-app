import { messageModel } from "../../DB/models/message.model.js"
import { userModel } from "../../DB/models/user.model.js"
import { errorRes } from "../../utils/error.handel.js"
import { identityRequestModel } from "../../DB/models/identityRequest.model.js"
import { conversationModel } from "../../DB/models/conversation.model.js"


export const sendMessage = async (content,images,to,from)=>{
    const recipient = await userModel.findById(to)
    if(!recipient){
        errorRes({
            msg : "recipient not found",
            statusCode : 404
        })
    }


    const message = await messageModel.create({
        content,
        images,
        from,
        to

    })

    return {
        data :{
            message
        }
    }
}

export const getInboxMessages = async (userId) => {
    const messages = await messageModel
        .find({ to: userId })
        .sort({ createdAt: -1 })
        .lean();

    const messageIds = messages.map(message => message._id);

    const acceptedRequests = await identityRequestModel
        .find({
            message: { $in: messageIds },
            requestedBy: userId,
            status: "accepted"
        })
        .select("message")
        .lean();

    const acceptedMessageIds = new Set(
        acceptedRequests.map(request => request.message.toString())
    );

    const inboxMessages = messages.map(message => {
        if (acceptedMessageIds.has(message._id.toString())) {
            return message;
        }

        const { from, ...anonymousMessage } = message;
        return anonymousMessage;
    });

    return {
        data: {
            messages: inboxMessages
        }
    };
}

export const requestSenderIdentity = async (messageId , userId)=>{
    const message = await messageModel.findOne({
        _id : messageId,
        to  :userId
    })
    if(!message){
        errorRes({
            msg  :"message not found",
            statusCode : 404
        })
    }

    const existingRequest = await identityRequestModel.findOne({
        message : messageId,
        requestedBy:userId
    })

    if(existingRequest){
        errorRes({
            msg:"identity request already exists",
            statusCode : 409
        })
    }


    const request = await identityRequestModel.create({
        message : message._id,
        requestedBy  :userId,
        sender : message.from
    })
    return {
        data : {
            request
        }
    }
}

export const getIdentityRequests = async (userId)=>{
    const requests = await identityRequestModel.
    find({sender:userId}).
    sort({createdAt: -1})
    //select("sender")

    return {
        data:{
            requests
        }
    }
}

export const respondToIdentityRequest = async (requestId,userId , status)=>{
    if(!["accepted","rejected"].includes(status)){
        errorRes({
            msg : "invalid request status",
            statusCode : 400
        })
    }
    const request = await identityRequestModel.findOneAndUpdate({
        _id : requestId,
        sender : userId,
        status:"pending"
    },{
        $set:{status}
    },{
        new :true,
        runValidators:true
    }
)
    if(!request){
        const existingRequest = await identityRequestModel.findOne({
            _id:requestId,
            sender : userId
        })
        if(!existingRequest){
            errorRes({
                msg:"identity request not found",
                statusCode:404
            })
        }
        errorRes({
            msg:"idntity request already handeld",
            statusCode:409
        })
    }
    return{
        data:{
            request
        }
    }
}

export const createConversation = async (requestId,userId)=>{
    const request = await identityRequestModel.findOne({
        _id :requestId,
        requestedBy:userId
    }).lean()

    if(!request){
        errorRes({msg:"Identity request not found",statusCode:404})
    }
    if(request.status !== "accepted"){
        errorRes({
            msg:"identity requset must be accepted first",
            statusCode:409
        })
    }

    const existingConversation = await conversationModel.findOne({
        identityRequest:request._id
    }).lean();
    if(existingConversation){
        return {
            data:{
                conversation:existingConversation
            }
        }
    }
    try{
        const conversation = await conversationModel.create({
            participants:[request.requestedBy ,request.sender],
            identityRequest:request._id
        })
        return {data :{conversation}}
    }catch(error){
        if(error.code ===11000){
            const conversation = await conversationModel.findOne({
                identityRequest:request._id
            }).lean();
            if(conversation){
                return{ 
                    data:{conversation}
                }
            }
        }
        throw error
    }
}

export const sendConversationMessage = async (
    content,
    images,
    conversationId,
    userId
) => {
    const chat = await conversationModel.findById(conversationId);

    if (!chat) {
        errorRes({
            msg: "conversation not found",
            statusCode: 404
        });
    }

    const isParticipant = chat.participants.some(
        participant => participant.toString() === userId.toString()
    );

    if (!isParticipant) {
        errorRes({
            msg: "you are not a participant in this conversation",
            statusCode: 403
        });
    }

    const recipientId = chat.participants.find(
        participant => participant.toString() !== userId.toString()
    );

    const recipient = await userModel.findById(recipientId);

    if (!recipient) {
        errorRes({
            msg: "recipient not found",
            statusCode: 404
        });
    }

    const message = await messageModel.create({
        content,
        images,
        conversation: chat._id,
        from: userId,
        to: recipientId
    });

    return {
        data: {
            message
        }
    };
};


export const getConversationMessages = async (conversationId, userId) => {
    const conversation = await conversationModel.findById(conversationId);

    if (!conversation) {
        errorRes({
            msg: "conversation not found",
            statusCode: 404
        });
    }

    const isParticipant = conversation.participants.some(
        participant => participant.toString() === userId.toString()
    );

    if (!isParticipant) {
        errorRes({
            msg: "you are not a participant in this conversation",
            statusCode: 403
        });
    }

    const messages = await messageModel
        .find({
            conversation: conversationId
        })
        .sort({ createdAt: 1 })
        .lean();

    return {
        data: {
            messages
        }
    };
};
