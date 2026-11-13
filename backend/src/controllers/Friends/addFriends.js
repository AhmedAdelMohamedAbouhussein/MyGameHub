import userModel from '../../models/User.js'
import Friendship from '../../models/Friendship.js';
import Notification from '../../models/Notification.js';
import logger from '../../utils/logger.js';
import { hashId } from '../../utils/logSanitize.js';

export const addFriends = async (req, res, next) => {
  const friendPublicID = decodeURIComponent(req.params.friendId); // param now refers to friend's publicID

  try {
    // Check that both users exist and friend is active
    const [user, friend] = await Promise.all([
      userModel.findById(req.session.userId),
      userModel.findOne({ publicID: friendPublicID, isDeleted: false }),
    ]);

    if (!user || !friend) {
      const error = new Error("User not found");
      error.status = 404;
      return next(error);
    }

    // Privacy Check: Ensure target user allows friend requests
    if (friend.allowPublicFriendRequests === false) {
      const error = new Error("This user is not accepting friend requests");
      error.status = 403;
      return next(error);
    }

    const publicID = user.publicID;

    logger.debug({ from: hashId(publicID), to: hashId(friendPublicID) }, 'Friend request sent');

    // Prevent adding yourself
    if (publicID === friendPublicID) {
      const error = new Error("You cannot add yourself as a friend");
      error.status = 400;
      return next(error);
    }

    // Check if friendship already exists (both directions)
    const [existingSender, existingReceiver] = await Promise.all([
        Friendship.findOne({ userId: user._id, friendUserPublicID: friendPublicID, source: "User" }),
        Friendship.findOne({ userId: friend._id, friendUserPublicID: publicID, source: "User" }),
    ]);

    if (existingSender || existingReceiver) {
        return res.status(400).json({ message: "Friendship already exists or request pending" });
    }

    // Create friendship for sender
    await Friendship.create({
        userId: user._id,
        friendUserPublicID: friendPublicID,
        displayName: friend.name,
        avatar: friend.profilePicture,
        status: "pending",
        source: "User",
        requestedByMe: true,
        externalId: undefined   // keep field absent so sparse index is skipped
    });

    // Create friendship for receiver
    await Friendship.create({
        userId: friend._id,
        friendUserPublicID: publicID,
        displayName: user.name,
        avatar: user.profilePicture,
        status: "pending",
        source: "User",
        requestedByMe: false,
        externalId: undefined   // keep field absent so sparse index is skipped
    });

    // Create notification for friend
    await Notification.create({
        recipient: friend._id,
        sender: publicID,
        type: 'friend_request',
        message: `${user.name} sent you a friend request.`,
        link: '/managefriends'
    });

    res.status(200).json({ message: "Friend request sent!" });
  } catch (err) {
    // Gracefully handle duplicate key errors that slip past the pre-check
    // (e.g. concurrent requests hitting the unique index)
    if (err.code === 11000) {
      return res.status(400).json({ message: "Friendship already exists or request pending" });
    }
    next(err);
  }
};
