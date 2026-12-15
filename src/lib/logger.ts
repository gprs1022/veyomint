import pino from "pino";

const REDACTED_PATHS = [
  "password",
  "passwordHash",
  "token",
  "cookie",
  "authorization",
  "req.headers.cookie",
  "req.headers.authorization",
  "req.headers['x-razorpay-signature']",
  "whatsappInviteUrl",
  "telegramInviteUrl",
  "meetingUrl",
  "passcode",
];

export const logger = pino({
  level: process.env.LOG_LEVEL ?? "info",
  redact: {
    paths: REDACTED_PATHS,
    censor: "[REDACTED]",
  },
  base: {
    service: "veyomint-web",
    env: process.env.NODE_ENV ?? "development",
  },
});
