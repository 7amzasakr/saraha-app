import { Router } from "express";
import { uploadFile } from "../../utils/multer.js";
import { sendMessage,getInboxMessages ,requestSenderIdentity ,getIdentityRequests,respondToIdentityRequest ,createConversation, sendConversationMessage , getConversationMessages} from "./message.service.js";
import { successRes } from "../../utils/success.res.js";
import { auth } from "../../middlewares/auth.midddleware.js";
const router = Router()
export const routes = {
    base:"/messages",
    send :"/send", //POST
    inbox : "/inbox", //GET
    requestSenderIdentity :"/:messageId/request-identity", 
    getAllRequests : "/identity-requests", //GET
    updateRequest : "/identity-requests/:requestId", //PATCH
    createConver : "/identity-requests/:requestId/conversation", //POST
    sendConversationMessage: "/conversations/:conversationId/messages", //POST
    getConversationMessage: "/conversations/:conversationId/messages", //GET
}

//6b009cd22a9f2736432313d2

router.post(routes.send,auth ,uploadFile("messages").array("images",5),async(req,res)=>{
    const {content,to}= req.body
    const images = req.files.map(ele =>ele.path)
    const {data} = await sendMessage(content,images,to,req.user._id)


    successRes({
        res,
        data
    })
})

router.get(routes.inbox, auth ,async (req,res)=>{
    const {data} = await getInboxMessages(req.user._id)

    successRes({
        res,
        data
    })
})

router.post(routes.requestSenderIdentity,auth,async(req,res)=>{
        const {messageId}=req.params
        const {data}= await requestSenderIdentity(
            messageId,
            req.user._id
        )
        successRes({
            res,
            data
        })
    }
)

router.get(routes.getAllRequests,auth,async (req,res)=>{
    const {data} = await getIdentityRequests(req.user._id)
    successRes({
        res,
        data
    })
})

router.patch(routes.updateRequest,auth,async(req,res)=>{
    const {requestId} = req.params
    const {status} = req.body
    const {data} = await respondToIdentityRequest(requestId,req.user._id,status)
    successRes({res,data})
})

router.post(routes.createConver,auth,async(req,res)=>{
    const {requestId} = req.params

    const {data} = await createConversation(
        requestId,
        req.user._id
    )
    successRes({
        res,
        data
    })
})

router.post(routes.sendConversationMessage,auth,uploadFile("messages").array("images",5),async(req,res)=>{
    const {conversationId} = req.params
    const {content} = req.body
    const images = (req.files || []).map(file => file.path);

        const { data } = await sendConversationMessage(
            content,
            images,
            conversationId,
            req.user._id
        );

        successRes({
            res,
            data
        });
    }
);

router.get(routes.getConversationMessage,auth,async(req,res)=>{
    const {conversationId} = req.params
    const {data} = await getConversationMessages(
        conversationId,
        req.user._id
    )
    successRes({
        res,
        data
    })
})

export default router