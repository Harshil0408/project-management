import { Activity } from "../models/activity.schema.js"

const recordActivity = async (
    userId,
    action,
    resourceType,
    resourceId,
    details
) => {
    try {
        await Activity.create({
            user: userId,
            action,
            resourceType,
            resourceId,
            details
        })
    } catch (error) {
        console.log("Error in recordactivity controller", error)
        res.status(500).json({
            message: "Internal server error"
        });
    }
}

export { recordActivity }