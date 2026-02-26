import { getUserIdFromCookie, JSON_HEADERS } from "./utils/auth.js";
import { getUserById } from "./utils/users.js";

export const handler = async (event) => {
  const userId = getUserIdFromCookie(event.headers.cookie || "");
  if (!userId) {
    return { statusCode: 200, headers: JSON_HEADERS, body: JSON.stringify({ user: null }) };
  }
  const user = await getUserById(userId);
  if (!user) {
    return { statusCode: 200, headers: JSON_HEADERS, body: JSON.stringify({ user: null }) };
  }
  return {
    statusCode: 200,
    headers: JSON_HEADERS,
    body: JSON.stringify({ user: { id: user.id, username: user.username, email: user.email } }),
  };
};
