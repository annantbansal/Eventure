import jwt from 'jsonwebtoken';
export const protectClub=(req,res,next)=>{
    try {
        const token=req.headers.authorization?.split(" ")[1];
        if(!token){
            return res.status(401).json({
                success:false,
                message:'NO TOKEN RECEIVED'
            })
        }
        const decoded=jwt.verify(token,process.env.JWT_SECRET);
        if(decoded.role!=='club'){
            return res.status(403).json({
                success:false,
                message:"ACCESS DENIED"
            })
        }
        req.user={id:decoded.id};
        next();
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success:false,
            message:'INVALID TOKEN'
        })
    }
};
export const protectStudent=(req,res,next)=>{
    try {
        const token=req.headers.authorization?.split(" ")[1];
        if(!token){
            return res.status(400).json({
                success:false,
                message:'no token found'
            })
        }
        const decoded=jwt.verify(token,process.env.JWT_SECRET);
        if(decoded.role!=='student'){
            return res.status(403).json({
                success:false,
                message:'ACCESS DENIED'
            })
        }
        req.user={id:decoded.id};
        next();
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success:false,
            message:'AUTHORIZATION FAILED'
        })
    }
}