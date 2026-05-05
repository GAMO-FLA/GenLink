/**
 * Calculate Participant Stats
 * 
 * Reconciles stats/{userId} documents from source data for all participants.
 * Reads from users/{uid}/challenges, users/{uid}/teams, and submissions
 * to compute activeChallenges, activeTeams, totalSubmissions, and successRate.
 * 
 * Preserves existing prev values so month-over-month change tracking still works.
 */

import * as admin from "firebase-admin";
import { logger } from "firebase-functions/v2";
import { MidnightTask } from "./types";

const db = admin.firestore();

async function reconcileUserStats(userId: string): Promise<void> {
  const [challengesSnap, teamsSnap, submissionsSnap] = await Promise.all([
    db.collection("users").doc(userId).collection("challenges").get(),
    db.collection("users").doc(userId).collection("teams")
      .where("status", "==", "active").get(),
    db.collection("submissions").where("userId", "==", userId).get()
  ]);

  const activeChallengeIds: string[] = [];
  let completedCount = 0;
  let expiredCount = 0;

  for (const challengeDoc of challengesSnap.docs) {
    const data = challengeDoc.data();
    if (data.status === "in-progress") {
      activeChallengeIds.push(challengeDoc.id);
    } else if (data.status === "completed") {
      completedCount++;
    } else if (data.status === "expired") {
      expiredCount++;
    }
  }

  const activeTeamIds = teamsSnap.docs.map(d => d.id);
  const submissionIds = submissionsSnap.docs.map(d => d.id);

  const finishedTotal = completedCount + expiredCount;
  const successRateValue = finishedTotal > 0
    ? Math.round((completedCount / finishedTotal) * 100)
    : 0;

  const statsRef = db.collection("stats").doc(userId);
  const existing = await statsRef.get();
  const existingData = existing.data() || {};

  await statsRef.set({
    activeChallenges: {
      activeChallengeIds,
      prev: existingData.activeChallenges?.prev ?? 0
    },
    activeTeams: {
      activeTeamIds,
      prev: existingData.activeTeams?.prev ?? 0
    },
    totalSubmissions: {
      submissionIds,
      prev: existingData.totalSubmissions?.prev ?? 0
    },
    successRate: {
      value: successRateValue,
      prev: existingData.successRate?.prev ?? 0
    },
    lastReconciled: admin.firestore.FieldValue.serverTimestamp()
  }, { merge: true });
}

async function run(): Promise<void> {
  logger.info("Reconciling participant stats...");

  // Find users who have at least one challenge entry (active participants)
  const challengeRefs = await db.collectionGroup("challenges")
    .where("status", "in", ["in-progress", "submitted", "completed", "expired"])
    .select()
    .get();

  // Extract unique user IDs from paths: users/{userId}/challenges/{challengeId}
  const userIds = new Set<string>();
  for (const docSnap of challengeRefs.docs) {
    const parts = docSnap.ref.path.split("/");
    if (parts[0] === "users" && parts[2] === "challenges") {
      userIds.add(parts[1]);
    }
  }

  logger.info(`Found ${userIds.size} participants to reconcile`);

  let successCount = 0;
  let errorCount = 0;

  for (const userId of userIds) {
    try {
      await reconcileUserStats(userId);
      successCount++;
    } catch (error) {
      logger.error(`Failed to reconcile stats for user ${userId}`, { error });
      errorCount++;
    }
  }

  logger.info("Participant stats reconciliation complete", {
    total: userIds.size,
    success: successCount,
    errors: errorCount
  });
}

export const calculateParticipantStatsTask: MidnightTask = {
  name: "calculateParticipantStats",
  description: "Reconciles participant stats (activeChallenges, activeTeams, totalSubmissions, successRate) from source data",
  enabled: true,
  run
};
