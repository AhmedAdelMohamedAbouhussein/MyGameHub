import crypto from 'crypto';
import OtpSchema from '../../models/Otp.js'
import userModel from '../../models/User.js';
import config from '../../config/env.js'
import { generateOtpEmail } from '../../utils/emailTemplates.js';
import { sendEmail } from '../../utils/emailSender.js';

export async function sendOtpToUser({ userId, email, purpose, userName }) {
    try {
        await OtpSchema.deleteMany({ userId: userId, purpose: purpose });

        const otp = String(crypto.randomInt(100000, 1000000)); // Cryptographically secure 6-digit OTP

        const subjectMap = {
            email_verification: "Verify Your Email - GameHub",
            password_reset: "Reset Your Password - GameHub",
            restore_account: "Restore Your Account - GameHub",
            permanently_delete_account: "Authorize Account Deletion - GameHub",
            deactivate_account: "Authorize Account Deactivation - GameHub"
        };

        await OtpSchema.create({
            userId: userId,
            otp: otp,
            purpose: purpose,
        });

        await sendEmail({
            from: '"GameHub Security" <noreply@my-gamehub.com>',
            to: email,
            subject: subjectMap[purpose] || "Security Verification - GameHub",
            html: generateOtpEmail(userName, otp, purpose),
        });

        const now = new Date();

        if (purpose === "email_verification") {
            await userModel.findByIdAndUpdate(userId, { $inc: { 'resendCount.emailVerification.count': 1 }, $set: { 'resendCount.emailVerification.lastReset': now } });
        }
        if (purpose === "password_reset") {
            await userModel.findByIdAndUpdate(userId, { $inc: { 'resendCount.passwordReset.count': 1 }, $set: { 'resendCount.passwordReset.lastReset': now } });
        }
        if (purpose === "restore_account") {
            await userModel.findByIdAndUpdate(userId, { $inc: { 'resendCount.restoreAccount.count': 1 }, $set: { 'resendCount.restoreAccount.lastReset': now } });
        }
        if (purpose === "permanently_delete_account") {
            await userModel.findByIdAndUpdate(userId, { $inc: { 'resendCount.permanentlyDeleteAccount.count': 1 }, $set: { 'resendCount.permanentlyDeleteAccount.lastReset': now } });
        }
        if (purpose === "deactivate_account") {
            await userModel.findByIdAndUpdate(userId, { $inc: { 'resendCount.deactivateAccount.count': 1 }, $set: { 'resendCount.deactivateAccount.lastReset': now } });
        }

    }
    catch (err) {
        throw err; // let the calling route handler handle it
    }
}

async function checkResendLimit(user, userId, purposeKey) {
    const now = new Date();
    const otpInfo = user.resendCount[purposeKey];
    let updatedUser = user;

    if (now - otpInfo.lastReset > 24 * 60 * 60 * 1000) {
        updatedUser = await userModel.findByIdAndUpdate(
            userId,
            { $set: { [`resendCount.${purposeKey}.count`]: 0, [`resendCount.${purposeKey}.lastReset`]: now } },
            { new: true }
        );
    }

    if (updatedUser.resendCount?.[purposeKey].count >= 5) {
        const error = new Error("Maximum OTP resend attempts reached. Please try later.");
        error.status = 429;
        throw error;
    }
}


// @desc  get sent otp to user
// @route  POST /api/mail/sendotp
export const sendOtp = async (req, res, next) => {
    try {
        const { userId, email, purpose } = req.body;

        if ((!email && !userId) || !purpose) {
            const error = new Error("Missing required body parameters (email/userId, purpose)");
            error.status = 400;
            return next(error);
        }

        if (!["email_verification", "password_reset", "restore_account", "permanently_delete_account", "deactivate_account"].includes(purpose)) {
            const error = new Error("Invalid OTP purpose");
            error.status = 400;
            return next(error);
        }

        // Fetch user by userId or email to check resend count
        let user;
        if (userId) {
            user = await userModel.findById(userId);
        } else if (email) {
            user = await userModel.findOne({ email });
        }

        if (!user) {
            const error = new Error("User not found");
            error.status = 404;
            return next(error);
        }

        const effectiveUserId = user._id;

        if (purpose === "email_verification") {
            if (user.isVerified) {
                const error = new Error("User already verified")
                error.status = 400;
                return next(error);
            }

            await checkResendLimit(user, effectiveUserId, "emailVerification");
        }

        if (purpose === "password_reset") {
            await checkResendLimit(user, effectiveUserId, "passwordReset");
        }

        if (purpose === "restore_account") {
            if (user.isDeleted === false) {
                const error = new Error("User isnt deleted")
                error.status = 400;
                return next(error);
            }
            await checkResendLimit(user, effectiveUserId, "restoreAccount");
        }

        if (purpose === "permanently_delete_account") {
            await checkResendLimit(user, effectiveUserId, "permanentlyDeleteAccount");
        }

        if (purpose === "deactivate_account") {
            if (user.isDeleted === true) {
                const error = new Error("Account is already deactivated");
                error.status = 409;
                return next(error);
            }
            await checkResendLimit(user, effectiveUserId, "deactivateAccount");
        }

        await sendOtpToUser({ userId: effectiveUserId, email: user.email, purpose, userName: user.name });

        res.json({
            message: "verification email sent successfully, OTP will expire in 10 min",
            userId: effectiveUserId
        });
    }
    catch (err) {
        next(err);
    }
}