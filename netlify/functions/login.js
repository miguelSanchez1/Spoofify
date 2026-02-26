import { verifyPassword, createSessionCookie, JSON_HEADERS } from "./utils/auth.js";
import { getUserByEmail } from "./utils/users.js";

export const handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, headers: JSON_HEADERS, body: JSON.stringify({ ok: false, message: "Method not allowed" }) };
  }

  let data;
  try {
    data = JSON.parse(event.body || "{}");
  } catch {
    data = {};
  }

  const email = (data.email || "").trim();
  const password = data.password || "";

  if (!email || !password) {
    return {
      statusCode: 400,
      headers: JSON_HEADERS,
      body: JSON.stringify({ ok: false, message: "Email and password are required." }),
    };
  }

  const user = await getUserByEmail(email);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return {
      statusCode: 401,
      headers: JSON_HEADERS,
      body: JSON.stringify({ ok: false, message: "Invalid email or password." }),
    };
  }

  return {
    statusCode: 200,
    headers: {
      ...JSON_HEADERS,
      "Set-Cookie": createSessionCookie(user.id),
    },
    body: JSON.stringify({ ok: true, user: { id: user.id, username: user.username, email: user.email } }),
  };
};
