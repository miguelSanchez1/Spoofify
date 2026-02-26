import { getStore } from "@netlify/blobs";

function store() {
  return getStore("users");
}

export async function getUserById(id) {
  const s = store();
  const data = await s.get(`id:${id}`, { type: "json" });
  return data || null;
}

export async function getUserByEmail(email) {
  const s = store();
  const data = await s.get(`email:${email.toLowerCase()}`, { type: "json" });
  return data || null;
}

export async function createUser(username, email, passwordHash) {
  const s = store();
  const emailKey = email.toLowerCase();
  const usernameKey = username.toLowerCase();

  const existingEmail = await s.get(`email:${emailKey}`, { type: "json" });
  if (existingEmail) return { ok: false, message: "Email already in use." };

  const existingUsername = await s.get(`username:${usernameKey}`, { type: "json" });
  if (existingUsername) return { ok: false, message: "Username already taken." };

  let counter = await s.get("id_counter", { type: "json" });
  const id = counter ? counter.next : 1;
  await s.setJSON("id_counter", { next: id + 1 });

  const user = { id, username, email: emailKey, passwordHash };
  await s.setJSON(`id:${id}`, user);
  await s.setJSON(`email:${emailKey}`, user);
  await s.setJSON(`username:${usernameKey}`, { id, email: emailKey });

  return { ok: true, id };
}
