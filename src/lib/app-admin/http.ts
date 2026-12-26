/** Shared by the admin's API routes (/api/app/v1/admin/...). Server only. */

import { answer, limit } from "../app-request/http";
import { createAppMemoryStore, type AppMemoryStore } from "../app-request/memory-store";
import { isTrialStore } from "../help-request/store";
import { firebaseSignIn } from "./firebase-sign-in";
import type { AdminStore } from "./firestore-store";
import { createAdminMemoryStore } from "./memory-store";
import { adminOf } from "./sign-in";

const globalForTrial = globalThis as typeof globalThis & { __appTrialStore?: AppMemoryStore; __adminTrialStore?: AdminStore };

async function getAdminStore(): Promise<AdminStore> {
  if (isTrialStore()) {
    globalForTrial.__appTrialStore ||= createAppMemoryStore();
    return (globalForTrial.__adminTrialStore ||= createAdminMemoryStore(globalForTrial.__appTrialStore.cases));
  }
  const [{ adminDb }, { createAdminFirestoreStore }] = await Promise.all([import("@/lib/firebase-admin"), import("./firestore-store")]);
  if (!adminDb) throw new Error("The database is not set up on this server");
  return createAdminFirestoreStore(adminDb);
}

const MAX_PER_HOUR = 1000;

/** Runs `work` only for an admin. Nothing is read from the database before that is certain. */
export function forAdmin(request: Request, work: (store: AdminStore, admin: string, now: Date) => Promise<Response>): Promise<Response> {
  return answer(async () => {
    const admin = await adminOf(firebaseSignIn, request.headers.get("authorization"));
    limit(`admin ${admin}`, MAX_PER_HOUR);
    return work(await getAdminStore(), admin, new Date());
  });
}
