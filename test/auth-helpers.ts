import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { user } from "@/db/schema";
import type { Role } from "@/lib/permissions";

/** Signs up a real user via better-auth, force-verifies + sets their role directly
 * (bypassing the normal invite/self-registration flows, which are what we're testing
 * elsewhere), and returns request Headers carrying a real session cookie. */
export async function createSignedInUser(options: {
  name: string;
  email: string;
  password: string;
  role: Role;
}) {
  await auth.api.signUpEmail({
    body: { name: options.name, email: options.email, password: options.password },
  });

  await db
    .update(user)
    .set({ emailVerified: true, role: options.role })
    .where(eq(user.email, options.email));

  const { headers } = await auth.api.signInEmail({
    body: { email: options.email, password: options.password },
    returnHeaders: true,
  });

  const cookie = headers
    .getSetCookie()
    .map((entry) => entry.split(";")[0])
    .join("; ");

  const [createdUser] = await db.select().from(user).where(eq(user.email, options.email));

  return { user: createdUser, headers: new Headers({ cookie }) };
}
