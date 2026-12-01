import crypto from "crypto";

export const CODE_STEP_SECONDS = 30;

const stepAt = (ms) => Math.floor(ms / (CODE_STEP_SECONDS * 1000));

const codeForStep = (secret, step) => {
  const hmac = crypto.createHmac("sha256", secret).update(String(step)).digest();
  const offset = hmac[hmac.length - 1] & 0xf;
  const num = hmac.readUInt32BE(offset) & 0x7fffffff;
  return String(num % 1000000).padStart(6, "0");
};

export const getCurrentCode = (secret, now = Date.now()) => ({
  code: codeForStep(secret, stepAt(now)),
  expiresInSeconds: CODE_STEP_SECONDS - Math.floor((now / 1000) % CODE_STEP_SECONDS),
});

const safeEqual = (a, b) => {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
};

// Accepts the current code and the one just before it
export const isCodeValid = (secret, submitted, now = Date.now()) => {
  const step = stepAt(now);
  const value = String(submitted || "").trim();
  return [step, step - 1].some((s) => safeEqual(codeForStep(secret, s), value));
};