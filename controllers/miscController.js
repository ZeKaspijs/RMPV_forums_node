import MiscModel from "../models/miscModel.js";

class MiscController {
    static async toggleLike(req, res) {
        const userID = req.session.userID;
        const { postID } = req.body;

        try {
            const result = await MiscModel.hasLiked(userID, 'post_id', postID);
            res.status(200).json({ message: result });

        } catch (error) {
            res.status(500).json({ error: 'Error occurred while liking.' });
        }
    }
}

export default MiscController;