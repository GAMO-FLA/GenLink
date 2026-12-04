/**
 * Maintenance Cloud Functions (admin only)
 *
 * migrateProfilePrivacy: profiles are publicly readable, so contact details must not live there.
 * For every profile it copies `phone` into the private users/{uid} doc (if not already set there)
 * and deletes `email` and `phone` from the profile. Safe to run more than once.
 * Pass { dryRun: true } to only count what would change.
 */

import * as admin from "firebase-admin";
import { onCall, HttpsError } from "firebase-functions/v2/https";
import { config } from "../config";
import { requireAdmin } from "../utils/auth";

interface MaintenanceRequest {
  action: "migrateProfilePrivacy";
  dryRun?: boolean;
}

export const maintenance = onCall(
  { region: config.region, timeoutSeconds: 540 },
  async (request) => {
    await requireAdmin(request);

    const data = (request.data || {}) as MaintenanceRequest;
    if (data.action !== "migrateProfilePrivacy") {
      throw new HttpsError("invalid-argument", "Unknown action. Use: migrateProfilePrivacy");
    }
    return await migrateProfilePrivacy(Boolean(data.dryRun));
  }
);

async function migrateProfilePrivacy(dryRun: boolean) {
  const db = admin.firestore();
  const FieldValue = admin.firestore.FieldValue;
  const writer = dryRun ? null : db.bulkWriter();

  let scanned = 0;
  let profilesCleaned = 0;
  let phonesMoved = 0;
  let last: FirebaseFirestore.QueryDocumentSnapshot | null = null;

  // Page through all profiles by document id
  for (;;) {
    let page = db.collection("profiles").orderBy(admin.firestore.FieldPath.documentId()).limit(300);
    if (last) page = page.startAfter(last);
    const snap = await page.get();
    if (snap.empty) break;

    for (const profileDoc of snap.docs) {
      scanned++;
      const profile = profileDoc.data();
      const hasEmail = profile.email !== undefined;
      const hasPhone = profile.phone !== undefined;
      if (!hasEmail && !hasPhone) continue;

      const phone = typeof profile.phone === "string" ? profile.phone.trim() : "";
      if (phone) {
        const userRef = db.collection("users").doc(profileDoc.id);
        const userDoc = await userRef.get();
        if (userDoc.exists && !userDoc.data()?.phone) {
          phonesMoved++;
          writer?.update(userRef, { phone, updated_at: new Date().toISOString() });
        }
      }

      profilesCleaned++;
      writer?.update(profileDoc.ref, { email: FieldValue.delete(), phone: FieldValue.delete() });
    }

    last = snap.docs[snap.docs.length - 1];
  }

  if (writer) await writer.close();

  console.log("migrateProfilePrivacy", { dryRun, scanned, profilesCleaned, phonesMoved });
  return { success: true, dryRun, scanned, profilesCleaned, phonesMoved };
}
