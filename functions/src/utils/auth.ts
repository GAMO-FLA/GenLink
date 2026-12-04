import * as admin from "firebase-admin";
import { HttpsError } from "firebase-functions/v2/https";

/**
 * Throws unless the caller is signed in and their users/{uid} document has user_type "admin".
 * Returns the caller's uid.
 */
export async function requireAdmin(request: { auth?: { uid: string } }): Promise<string> {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "User must be authenticated.");
  }
  const userDoc = await admin.firestore().collection("users").doc(request.auth.uid).get();
  if (userDoc.data()?.user_type !== "admin") {
    throw new HttpsError("permission-denied", "Admin privileges required.");
  }
  return request.auth.uid;
}
