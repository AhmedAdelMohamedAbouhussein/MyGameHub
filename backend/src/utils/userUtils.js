import mongoose from 'mongoose';
import { nanoid } from "nanoid";
import crypto from 'crypto';

export const generatePublicID = async function (name) {
    let isUnique = false;
    let newID;

    while (!isUnique) {
        // Strip whitespace and hash symbol so # remains the sole discriminator delimiter
        const cleanName = (name || "User").replace(/[\s#]+/g, "").slice(0, 30) || "User";
        const randomDigits = crypto.randomInt(10000, 100000); // 5-digit number
        newID = `${cleanName}#${randomDigits}`;

        const existing = await mongoose.models.User.findOne({ publicID: newID });
        if (!existing) isUnique = true;
    }

    return newID;
};

export const generateProfileHandle = async function () {
    let isUnique = false;
    let handle;

    while (!isUnique) {
        handle = nanoid(10); // e.g. "V1StGXR8_Z"
        const existing = await mongoose.models.User.findOne({ profileHandle: handle });
        if (!existing) isUnique = true;
    }

    return handle;
};
