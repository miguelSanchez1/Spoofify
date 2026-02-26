import { clearSessionCookie, JSON_HEADERS } from "./utils/auth.js";

export const handler = async () => {
  return {
    statusCode: 200,
    headers: {
      ...JSON_HEADERS,
      "Set-Cookie": clearSessionCookie(),
    },
    body: JSON.stringify({ ok: true }),
  };
};
