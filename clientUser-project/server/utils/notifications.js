const nodemailer = require("nodemailer");
const NotificationLog = require("../models/NotificationLog");

function hasGmailOAuth() {
    return Boolean(
        process.env.GMAIL_USER &&
        process.env.GOOGLE_CLIENT_ID &&
        process.env.GOOGLE_CLIENT_SECRET &&
        process.env.GOOGLE_REFRESH_TOKEN
    );
}

async function sendViaGmailApi({ from, to, subject, text }) {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
            client_id: process.env.GOOGLE_CLIENT_ID,
            client_secret: process.env.GOOGLE_CLIENT_SECRET,
            refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
            grant_type: "refresh_token"
        }),
        signal: AbortSignal.timeout(8000)
    });

    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
        throw new Error(tokenData.error_description || tokenData.error || "Failed to obtain Gmail access token.");
    }

    const rawMessage = [
        `From: ${from}`,
        `To: ${to}`,
        `Subject: ${subject}`,
        "MIME-Version: 1.0",
        "Content-Type: text/plain; charset=UTF-8",
        "",
        text
    ].join("\r\n");

    const encoded = Buffer.from(rawMessage)
        .toString("base64")
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/, "");

    const sendRes = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${tokenData.access_token}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ raw: encoded }),
        signal: AbortSignal.timeout(10000)
    });

    const sendData = await sendRes.json();
    if (!sendRes.ok) {
        throw new Error(sendData.error?.message || "Gmail API send failed.");
    }
    return sendData.id || "Sent via Gmail API";
}

function createEmailTransporter() {
    if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
        return null;
    }
    return nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: Number(process.env.SMTP_PORT) === 465,
        connectionTimeout: 8000,
        greetingTimeout: 8000,
        socketTimeout: 10000,
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
        }
    });
}

async function sendEmail({ userId, to, subject, message, event }) {
    if (!to) return null;
    let status = "queued";
    let providerResponse = "Email provider not configured; logged locally.";
    const from = process.env.EMAIL_FROM || process.env.GMAIL_USER || process.env.SMTP_USER;

    if (hasGmailOAuth()) {
        try {
            providerResponse = await sendViaGmailApi({ from, to, subject, text: message });
            status = "sent";
        } catch (err) {
            status = "failed";
            providerResponse = err.message;
            console.error(`[Gmail API Error - ${event}]`, err.message);
        }
    } else {
        const transporter = createEmailTransporter();
        if (transporter) {
            try {
                const info = await transporter.sendMail({ from, to, subject, text: message });
                status = "sent";
                providerResponse = info.messageId || "Sent";
            } catch (err) {
                status = "failed";
                providerResponse = err.message;
            }
        } else {
            console.log(`[Email Notification - ${event}] To: ${to} | Subject: ${subject} | ${message}`);
        }
    }

    return NotificationLog.create({
        recipientUser: userId,
        email: to,
        channel: "email",
        event,
        subject,
        message,
        status,
        providerResponse
    }).catch(() => null);
}

async function sendSms({ userId, to, message, event }) {
    if (!to) return null;
    let status = "queued";
    let providerResponse = "SMS provider not configured; logged locally.";

    if (process.env.TEXTBEE_API_KEY && process.env.TEXTBEE_DEVICE_ID) {
        try {
            const res = await fetch(
                `https://api.textbee.dev/api/v1/gateway/devices/${encodeURIComponent(process.env.TEXTBEE_DEVICE_ID)}/send-sms`,
                {
                    method: "POST",
                    headers: {
                        "x-api-key": process.env.TEXTBEE_API_KEY,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        recipients: [to],
                        message
                    })
                }
            );
            const body = await res.text();
            status = res.ok ? "sent" : "failed";
            providerResponse = body.slice(0, 300);
        } catch (err) {
            status = "failed";
            providerResponse = err.message;
        }
    } else if (process.env.SEMAPHORE_API_KEY) {
        try {
            const res = await fetch("https://api.semaphore.co/api/v4/messages", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    apikey: process.env.SEMAPHORE_API_KEY,
                    number: to,
                    message,
                    sendername: process.env.SEMAPHORE_SENDER_NAME || "GRTI"
                })
            });
            const body = await res.text();
            status = res.ok ? "sent" : "failed";
            providerResponse = body.slice(0, 300);
        } catch (err) {
            status = "failed";
            providerResponse = err.message;
        }
    } else if (process.env.INFOBIP_BASE_URL && process.env.INFOBIP_API_KEY) {
        try {
            const res = await fetch(`${process.env.INFOBIP_BASE_URL.replace(/\/$/, "")}/sms/2/text/advanced`, {
                method: "POST",
                headers: {
                    Authorization: `App ${process.env.INFOBIP_API_KEY}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    messages: [{ from: process.env.INFOBIP_SENDER || "GRTI", destinations: [{ to }], text: message }]
                })
            });
            const body = await res.text();
            status = res.ok ? "sent" : "failed";
            providerResponse = body.slice(0, 300);
        } catch (err) {
            status = "failed";
            providerResponse = err.message;
        }
    } else {
        console.log(`[SMS Notification - ${event}] To: ${to} | ${message}`);
    }

    return NotificationLog.create({
        recipientUser: userId,
        phone: to,
        channel: "sms",
        event,
        message,
        status,
        providerResponse
    }).catch(() => null);
}

/**
 * Dispatches both Email and SMS notifications safely without blocking or throwing.
 */
async function notifyUser({ user, event, subject, message }) {
    if (!user) return;
    await Promise.all([
        user.email ? sendEmail({ userId: user._id, to: user.email, subject, message, event }) : null,
        user.phone ? sendSms({ userId: user._id, to: user.phone, message, event }) : null
    ]);
}

module.exports = { sendEmail, sendSms, notifyUser };
