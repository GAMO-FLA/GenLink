import * as admin from "firebase-admin";
import { CallableRequest, HttpsError, onCall } from "firebase-functions/v2/https";
import { config } from "../config";

const db = admin.firestore();

const XP_EVENTS_COLLECTION = "xp_events";

export const XP_RULES = {
  challenge_join: 10,
  submission: 50,
  winner_first: 1000,
  winner_second: 600,
  winner_third: 400,
  winner_special: 200,
} as const;

type ParticipantEventType = "challenge_join" | "challenge_join_team" | "submission";
export type WinnerPlacement = "first" | "second" | "third" | "special";

interface AwardEventResult {
  awarded: boolean;
  eventKey: string;
  xpAwardedPerUser: number;
  recipientsCount: number;
}

interface AwardParticipantXpRequest {
  eventType?: ParticipantEventType;
  challengeId?: string;
  userId?: string;
  teamId?: string;
  submissionId?: string;
}

interface WinnerXpRequest {
  challengeId: string;
  placement: WinnerPlacement;
  participantId?: string;
  teamId?: string;
  metadata?: Record<string, unknown>;
}

interface SubmissionRecord {
  challengeId?: string;
  status?: string;
  teamId?: string;
  userId?: string;
}

function parseString(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : null;
}

function parseOptionalString(value: unknown): string | undefined {
  const parsed = parseString(value);
  return parsed ?? undefined;
}

function sanitizeMetadata(data: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(data).filter(([, value]) => value !== undefined));
}

function toEventToken(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9_-]+/g, "_").replace(/^_+|_+$/g, "");
}

function getWinnerXp(placement: WinnerPlacement): number {
  if (placement === "first") return XP_RULES.winner_first;
  if (placement === "second") return XP_RULES.winner_second;
  if (placement === "third") return XP_RULES.winner_third;
  return XP_RULES.winner_special;
}

async function isActiveTeamMember(teamId: string, userId: string): Promise<boolean> {
  const memberRef = db.collection("teams").doc(teamId).collection("members").doc(userId);
  const memberDoc = await memberRef.get();

  if (memberDoc.exists) {
    const status = parseOptionalString(memberDoc.data()?.status);
    return !status || status === "active";
  }

  // Backward-compatible fallback for older team records.
  const teamDoc = await db.collection("teams").doc(teamId).get();
  const memberIds = teamDoc.data()?.memberIds;
  return Array.isArray(memberIds) && memberIds.includes(userId);
}

async function getActiveTeamMemberIds(teamId: string): Promise<string[]> {
  const membersSnapshot = await db
    .collection("teams")
    .doc(teamId)
    .collection("members")
    .where("status", "==", "active")
    .get();

  const memberIds: string[] = [];
  for (const docSnap of membersSnapshot.docs) {
    const parsedId = parseString(docSnap.data().userId) || docSnap.id;
    if (parsedId) {
      memberIds.push(parsedId);
    }
  }

  if (memberIds.length > 0) {
    return Array.from(new Set(memberIds));
  }

  const teamDoc = await db.collection("teams").doc(teamId).get();
  const fallbackMemberIds = teamDoc.data()?.memberIds;
  if (!Array.isArray(fallbackMemberIds)) {
    return [];
  }

  const validFallbackMemberIds = fallbackMemberIds
    .map((id) => parseString(id))
    .filter((id): id is string => Boolean(id));

  return Array.from(new Set(validFallbackMemberIds));
}

async function applyXpEvent(params: {
  eventKey: string;
  eventType: string;
  recipients: string[];
  xpAmount: number;
  metadata?: Record<string, unknown>;
}): Promise<AwardEventResult> {
  const recipients = Array.from(new Set(params.recipients.map((id) => id.trim()).filter(Boolean)));

  if (recipients.length === 0) {
    throw new HttpsError("failed-precondition", "No eligible recipients found for XP event");
  }

  const eventRef = db.collection(XP_EVENTS_COLLECTION).doc(params.eventKey);

  const awarded = await db.runTransaction(async (transaction: admin.firestore.Transaction) => {
    const existingEvent = await transaction.get(eventRef);
    if (existingEvent.exists) {
      return false;
    }

    for (const recipientId of recipients) {
      const profileRef = db.collection(config.collections.profiles).doc(recipientId);
      transaction.set(
        profileRef,
        {
          userId: recipientId,
          xp: admin.firestore.FieldValue.increment(params.xpAmount),
          contributions: admin.firestore.FieldValue.increment(params.xpAmount),
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        },
        { merge: true }
      );
    }

    transaction.set(eventRef, {
      eventKey: params.eventKey,
      eventType: params.eventType,
      recipients,
      xpAwardedPerUser: params.xpAmount,
      totalXpAwarded: params.xpAmount * recipients.length,
      metadata: sanitizeMetadata(params.metadata ?? {}),
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    return true;
  });

  return {
    awarded,
    eventKey: params.eventKey,
    xpAwardedPerUser: params.xpAmount,
    recipientsCount: recipients.length,
  };
}

export const points = onCall(
  { region: config.region },
  async (request: CallableRequest<AwardParticipantXpRequest>) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Authentication is required");
  }

  const callerUid = request.auth.uid;
  const payload = (request.data ?? {}) as AwardParticipantXpRequest;
  const eventType = payload.eventType;

  if (!eventType) {
    throw new HttpsError("invalid-argument", "eventType is required");
  }

  if (eventType === "challenge_join") {
    const userId = parseString(payload.userId);
    const challengeId = parseString(payload.challengeId);

    if (!userId || !challengeId) {
      throw new HttpsError("invalid-argument", "userId and challengeId are required");
    }

    if (callerUid !== userId) {
      throw new HttpsError("permission-denied", "You can only award join XP for your own account");
    }

    const joinDoc = await db
      .collection(config.collections.users)
      .doc(userId)
      .collection("challenges")
      .doc(challengeId)
      .get();

    if (!joinDoc.exists) {
      throw new HttpsError("failed-precondition", "Challenge join record not found");
    }

    const result = await applyXpEvent({
      eventKey: `join:${userId}:${challengeId}`,
      eventType,
      recipients: [userId],
      xpAmount: XP_RULES.challenge_join,
      metadata: { challengeId, userId, actorId: callerUid },
    });

    return { success: true, ...result };
  }

  if (eventType === "challenge_join_team") {
    const teamId = parseString(payload.teamId);
    const challengeId = parseString(payload.challengeId);

    if (!teamId || !challengeId) {
      throw new HttpsError("invalid-argument", "teamId and challengeId are required");
    }

    const callerIsActiveMember = await isActiveTeamMember(teamId, callerUid);
    if (!callerIsActiveMember) {
      throw new HttpsError("permission-denied", "Only active team members can award team join XP");
    }

    const teamJoinDoc = await db
      .collection("teams")
      .doc(teamId)
      .collection("challenges")
      .doc(challengeId)
      .get();

    if (!teamJoinDoc.exists) {
      throw new HttpsError("failed-precondition", "Team challenge join record not found");
    }

    const recipients = await getActiveTeamMemberIds(teamId);
    const result = await applyXpEvent({
      eventKey: `team_join:${teamId}:${challengeId}`,
      eventType,
      recipients,
      xpAmount: XP_RULES.challenge_join,
      metadata: { challengeId, teamId, actorId: callerUid },
    });

    return { success: true, ...result };
  }

  if (eventType === "submission") {
    const submissionId = parseString(payload.submissionId);
    if (!submissionId) {
      throw new HttpsError("invalid-argument", "submissionId is required");
    }

    const submissionDoc = await db.collection(config.collections.submissions).doc(submissionId).get();
    if (!submissionDoc.exists) {
      throw new HttpsError("not-found", "Submission not found");
    }

    const submissionData = submissionDoc.data() as SubmissionRecord;
    if (submissionData.status !== "submitted") {
      throw new HttpsError("failed-precondition", "Submission must be in submitted status");
    }

    const challengeId = parseOptionalString(submissionData.challengeId);
    const teamId = parseOptionalString(submissionData.teamId);
    const submissionUserId = parseOptionalString(submissionData.userId);

    let recipients: string[] = [];
    if (teamId) {
      const callerIsActiveMember = await isActiveTeamMember(teamId, callerUid);
      if (!callerIsActiveMember) {
        throw new HttpsError("permission-denied", "Only active team members can award team submission XP");
      }
      recipients = await getActiveTeamMemberIds(teamId);
    } else if (submissionUserId) {
      if (callerUid !== submissionUserId) {
        throw new HttpsError("permission-denied", "You can only award submission XP for your own submission");
      }
      recipients = [submissionUserId];
    } else {
      throw new HttpsError("failed-precondition", "Submission is missing recipient information");
    }

    const result = await applyXpEvent({
      eventKey: `submission:${submissionId}`,
      eventType,
      recipients,
      xpAmount: XP_RULES.submission,
      metadata: {
        submissionId,
        challengeId,
        teamId,
        userId: submissionUserId,
        actorId: callerUid,
      },
    });

    return { success: true, ...result };
  }

  throw new HttpsError("invalid-argument", `Unsupported eventType: ${String(eventType)}`);
  }
);

export async function awardWinnerXp(params: WinnerXpRequest): Promise<AwardEventResult> {
  const challengeId = parseString(params.challengeId);
  if (!challengeId) {
    throw new HttpsError("invalid-argument", "challengeId is required for winner XP");
  }

  const winnerId = parseOptionalString(params.participantId);
  const teamId = parseOptionalString(params.teamId);

  if (!winnerId && !teamId) {
    throw new HttpsError("invalid-argument", "Either participantId or teamId is required for winner XP");
  }

  const recipients = teamId ? await getActiveTeamMemberIds(teamId) : [winnerId as string];
  const recipientKey = teamId ? `team_${teamId}` : (winnerId as string);
  const xpAmount = getWinnerXp(params.placement);
  const specialAwardName = parseOptionalString(params.metadata?.awardType);
  const winnerEventType =
    params.placement === "special" && specialAwardName
      ? `winner_special_${toEventToken(specialAwardName)}`
      : `winner_${params.placement}`;

  const result = await applyXpEvent({
    eventKey: `win:${challengeId}:${winnerEventType}:${recipientKey}`,
    eventType: winnerEventType,
    recipients,
    xpAmount,
    metadata: {
      challengeId,
      placement: params.placement,
      teamId,
      participantId: winnerId,
      ...sanitizeMetadata(params.metadata ?? {}),
    },
  });

  return result;
}