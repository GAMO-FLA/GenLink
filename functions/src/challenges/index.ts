import { onCall, HttpsError } from "firebase-functions/v2/https";
import * as admin from "firebase-admin";
import { config } from "../config/index";
import { addNotification } from "../notifications";

const db = admin.firestore();

interface ChallengeInvitationRequest {
  action: "invite" | "bulkInvite" | "listInvitations" | "revokeInvitation" | "participantContacts";
  challengeId: string;
  email?: string;
  emails?: string[];
  invitedUserId?: string;
  userIds?: string[];
}

export const challenges = onCall({ region: config.region }, async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "User must be authenticated");
  }

  const userId = request.auth.uid;
  const data = request.data as ChallengeInvitationRequest;
  const { action, challengeId } = data;

  if (!challengeId) {
    throw new HttpsError("invalid-argument", "challengeId is required");
  }

  const challengeRef = db.collection("challenges").doc(challengeId);
  const challengeSnap = await challengeRef.get();
  if (!challengeSnap.exists) {
    throw new HttpsError("not-found", "Challenge not found");
  }
  const challenge = challengeSnap.data()!;

  const isOrganizer = challenge.createdBy === userId ||
    (challenge.organizationId && await checkOrgMember(challenge.organizationId, userId));
  
  if (!isOrganizer) {
    throw new HttpsError("permission-denied", "Only challenge organizers can manage invitations");
  }

  switch (action) {
    case "invite":
      return await handleInvite(userId, challengeId, challenge, data.email);
    case "bulkInvite":
      return await handleBulkInvite(userId, challengeId, challenge, data.emails);
    case "listInvitations":
      return await handleListInvitations(challengeId);
    case "revokeInvitation":
      return await handleRevokeInvitation(challengeId, data.invitedUserId);
    case "participantContacts":
      return await handleParticipantContacts(userId, challengeId, challenge, data.userIds);
    default:
      throw new HttpsError("invalid-argument", `Unknown action: ${action}`);
  }
});

async function checkOrgMember(orgId: string, userId: string): Promise<boolean> {
  const staffRef = db.collection("organizations").doc(orgId).collection("staff").doc(userId);
  const staffSnap = await staffRef.get();
  return staffSnap.exists;
}

/**
 * Look a participant up by email through Firebase Auth (emails are not stored on public profiles).
 */
async function findUserByEmail(email: string): Promise<{ uid: string; name: string } | null> {
  let uid: string;
  try {
    const authUser = await admin.auth().getUserByEmail(email.trim());
    uid = authUser.uid;
  } catch (error: unknown) {
    if ((error as { code?: string })?.code === "auth/user-not-found") return null;
    throw error;
  }

  // Only participants (who have a profile) can be invited
  const profileDoc = await db.collection("profiles").doc(uid).get();
  if (!profileDoc.exists) return null;

  const profile = profileDoc.data() || {};
  const name = profile.firstName
    ? `${profile.firstName} ${profile.lastName || ""}`.trim()
    : profile.displayName || profile.name || email;

  return { uid, name };
}

async function handleInvite(
  inviterId: string,
  challengeId: string,
  challenge: FirebaseFirestore.DocumentData,
  email?: string,
) {
  if (!email) {
    throw new HttpsError("invalid-argument", "email is required for invite action");
  }

  const trimmedEmail = email.toLowerCase().trim();
  const user = await findUserByEmail(trimmedEmail);

  if (!user) {
    throw new HttpsError("not-found", `No user found with email: ${trimmedEmail}`);
  }

  const invitationRef = db.collection("challenges").doc(challengeId)
    .collection("invitations").doc(user.uid);
  const existingInvitation = await invitationRef.get();

  if (existingInvitation.exists) {
    const existingData = existingInvitation.data()!;
    if (existingData.status === "accepted") {
      throw new HttpsError("already-exists", "This user has already accepted an invitation");
    }
    if (existingData.status === "pending") {
      throw new HttpsError("already-exists", "An invitation is already pending for this user");
    }
  }

  await invitationRef.set({
    invitedBy: inviterId,
    invitedAt: admin.firestore.FieldValue.serverTimestamp(),
    email: trimmedEmail,
    status: "pending",
    userName: user.name,
  });

  // Also create a record in the user's invitations subcollection for dashboard visibility
  await db.collection("users").doc(user.uid).collection("invitations").doc(`challenge_${challengeId}`).set({
    type: "challenge",
    challengeId,
    challengeTitle: challenge.title || "Untitled Challenge",
    organizationName: challenge.companyInfo?.name || "Unknown Organization",
    invitedBy: inviterId,
    invitedAt: admin.firestore.FieldValue.serverTimestamp(),
    status: "pending",
  });

  await addNotification(user.uid, {
    type: "invite",
    title: "Challenge Invitation",
    message: `You've been invited to join "${challenge.title || "a challenge"}"`,
    link: `/challenge/${challengeId}`,
    actionLabel: "View Challenge",
    metadata: { challengeId, type: "challenge_invite" },
  });

  return { success: true, invitedUserId: user.uid, userName: user.name };
}

async function handleBulkInvite(
  inviterId: string,
  challengeId: string,
  challenge: FirebaseFirestore.DocumentData,
  emails?: string[],
) {
  if (!emails || !Array.isArray(emails) || emails.length === 0) {
    throw new HttpsError("invalid-argument", "emails array is required for bulkInvite action");
  }

  if (emails.length > 50) {
    throw new HttpsError("invalid-argument", "Cannot invite more than 50 users at once");
  }

  const results = await Promise.allSettled(
    emails.map(async (email) => {
      try {
        const result = await handleInvite(inviterId, challengeId, challenge, email);
        return { email, ...result };
      } catch (error: any) {
        return { email, success: false, error: error.message || "Failed to invite" };
      }
    })
  );

  const successes = results.filter(r => r.status === "fulfilled").map(r => (r as PromiseFulfilledResult<any>).value);
  const failures = results.filter(r => r.status === "rejected").map(r => (r as PromiseRejectedResult).reason);

  return {
    success: true,
    invited: successes.filter(s => s.success),
    failed: [...successes.filter(s => !s.success), ...failures],
    total: emails.length,
  };
}

async function handleListInvitations(challengeId: string) {
  const invitationsSnap = await db.collection("challenges").doc(challengeId)
    .collection("invitations")
    .orderBy("invitedAt", "desc")
    .get();

  const invitations = invitationsSnap.docs.map((doc) => ({
    userId: doc.id,
    ...doc.data(),
    invitedAt: doc.data().invitedAt?.toDate?.()?.toISOString() || null,
  }));

  return { success: true, invitations };
}

async function handleRevokeInvitation(challengeId: string, invitedUserId?: string) {
  if (!invitedUserId) {
    throw new HttpsError("invalid-argument", "invitedUserId is required for revokeInvitation action");
  }

  const invitationRef = db.collection("challenges").doc(challengeId)
    .collection("invitations").doc(invitedUserId);
  const invitationSnap = await invitationRef.get();

  if (!invitationSnap.exists) {
    throw new HttpsError("not-found", "Invitation not found");
  }

  await invitationRef.delete();

  // Also remove from user's invitations subcollection
  await db.collection("users").doc(invitedUserId)
    .collection("invitations").doc(`challenge_${challengeId}`).delete();

  return { success: true };
}

/**
 * Contact emails for participants who submitted to this challenge.
 * - Caller must be an organizer of the challenge (checked by the dispatcher) AND approved
 *   (admin, or an approved partner whose organization is approved).
 * - Participation is proven by the individual submission document id `${uid}_${challengeId}`,
 *   which only that user can create (see firestore.rules), never by the client-writable userId field.
 * - Emails come from Firebase Auth.
 */
async function handleParticipantContacts(
  callerId: string,
  challengeId: string,
  challenge: FirebaseFirestore.DocumentData,
  userIds?: string[]
) {
  const callerDoc = await db.collection("users").doc(callerId).get();
  const caller = callerDoc.data() || {};
  // Approval is decided only from server-managed data: the caller's own users doc and organization
  // (users/{uid}.organization_id and status can't be changed by the user; see firestore.rules).
  let approved = caller.user_type === "admin";
  const callerOrgId = typeof caller.organization_id === "string" ? caller.organization_id : "";
  if (!approved && caller.user_type === "partner" && caller.status === "approved" && callerOrgId &&
      challenge.organizationId === callerOrgId) {
    const orgDoc = await db.collection("organizations").doc(callerOrgId).get();
    approved = orgDoc.data()?.status === "approved";
  }
  if (!approved) {
    throw new HttpsError("permission-denied", "Only approved organizers can view participant contacts");
  }

  const requested = Array.from(new Set((userIds || []).filter((id) => typeof id === "string" && id && !id.includes("/")))).slice(0, 300);
  if (requested.length === 0) return { success: true, contacts: {} };

  const refs = requested.map((uid) => db.collection("submissions").doc(`${uid}_${challengeId}`));
  const submissionDocs = await db.getAll(...refs);
  const submitted = submissionDocs
    .filter((snap) => snap.exists && snap.data()?.challengeId === challengeId)
    .map((snap) => snap.id.slice(0, snap.id.length - challengeId.length - 1));

  const contacts: Record<string, string> = {};
  for (let i = 0; i < submitted.length; i += 100) {
    const result = await admin.auth().getUsers(submitted.slice(i, i + 100).map((uid) => ({ uid })));
    result.users.forEach((u) => {
      if (u.email) contacts[u.uid] = u.email;
    });
  }

  return { success: true, contacts };
}
