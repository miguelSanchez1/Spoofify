import { hashPassword, createSessionCookie, JSON_HEADERS } from "./utils/auth.js";
import { createUser } from "./utils/users.js";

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

  const username = (data.username || "").trim();
  const email = (data.email || "").trim();
  const password = data.password || "";

  if (!username || !email || !password) {
    return {
      statusCode: 400,
      headers: JSON_HEADERS,
      body: JSON.stringify({ ok: false, message: "Username, email, and password are required." }),
    };
  }

  if (password.length < 6) {
    return {
      statusCode: 400,
      headers: JSON_HEADERS,
      body: JSON.stringify({ ok: false, message: "Password must be at least 6 characters." }),
    };
  }

  const passwordHash = hashPassword(password);
  const result = await createUser(username, email, passwordHash);

  if (!result.ok) {
    return {
      statusCode: 400,
      headers: JSON_HEADERS,
      body: JSON.stringify({ ok: false, message: result.message }),
    };
  }

  return {
    statusCode: 201,
    headers: {
      ...JSON_HEADERS,
      "Set-Cookie": createSessionCookie(result.id),
    },
    body: JSON.stringify({ ok: true, message: "Account created." }),
  };
};
