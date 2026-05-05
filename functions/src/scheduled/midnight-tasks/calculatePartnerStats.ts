/**
 * Calculate Partner Stats
 * 
 * Reconciles stats/org_{orgId} documents from source data for all organizations.
 * Reads from organizations/{orgId}/challenges and submissions to compute
 * activeChallenges, totalChallenges, totalParticipants, totalSubmissions,
 * and totalPrizePool.
 * 
 * Preserves existing prev values so month-over-month change tracking still works.
 */

import * as admin from "firebase-admin";
import { logger } from "firebase-functions/v2";
import { MidnightTask } from "./types";
import { convertToUSD } from "../../config";

const db = admin.firestore();

async function reconcileOrgStats(orgId: string): Promise<void> {
  // Get all challenge IDs for this org
  const orgChallengesSnap = await db
    .collection("organizations").doc(orgId)
    .collection("challenges").get();

  const challengeIds = orgChallengesSnap.docs.map(d => d.id);

  if (challengeIds.length === 0) {
    return;
  }

  const activeChallengeIds: string[] = [];
  const allChallengeIds: string[] = [];
  let totalPrizePool = 0;
  const prizeAddedChallengeIds: string[] = [];

  // Fetch full challenge data for each
  for (const challengeId of challengeIds) {
    const challengeDoc = await db.collection("challenges").doc(challengeId).get();
    if (!challengeDoc.exists) continue;

    const data = challengeDoc.data()!;
    allChallengeIds.push(challengeId);

    if (data.status === "active") {
      activeChallengeIds.push(challengeId);
    }

    const prize = data.total_prize || 0;
    if (prize > 0) {
      totalPrizePool += convertToUSD(prize, data.currency);
      prizeAddedChallengeIds.push(challengeId);
    }
  }

  // Count submissions across all challenges (batch in groups of 10 for 'in' limit)
  const submissionIds: string[] = [];
  for (let i = 0; i < allChallengeIds.length; i += 10) {
    const batch = allChallengeIds.slice(i, i + 10);
    const submissionsSnap = await db.collection("submissions")
      .where("challengeId", "in", batch)
      .select()
      .get();
    for (const subDoc of submissionsSnap.docs) {
      submissionIds.push(subDoc.id);
    }
  }

  // Build unique participant IDs from submissions
  const participantIds = new Set<string>();
  for (let i = 0; i < allChallengeIds.length; i += 10) {
    const batch = allChallengeIds.slice(i, i + 10);
    const submissionsSnap = await db.collection("submissions")
      .where("challengeId", "in", batch)
      .get();
    for (const subDoc of submissionsSnap.docs) {
      const data = subDoc.data();
      if (data.userId) participantIds.add(data.userId);
    }
  }

  const statsRef = db.collection("stats").doc(`org_${orgId}`);
  const existing = await statsRef.get();
  const existingData = existing.data() || {};

  await statsRef.set({
    activeChallenges: {
      activeChallengeIds,
      prev: existingData.activeChallenges?.prev ?? 0
    },
    totalChallenges: {
      challengeIds: allChallengeIds,
      prev: existingData.totalChallenges?.prev ?? 0
    },
    totalParticipants: {
      participantIds: Array.from(participantIds),
      prev: existingData.totalParticipants?.prev ?? 0
    },
    totalSubmissions: {
      submissionIds,
      prev: existingData.totalSubmissions?.prev ?? 0
    },
    totalPrizePool: {
      value: totalPrizePool,
      prev: existingData.totalPrizePool?.prev ?? 0,
      prizeAddedChallengeIds
    },
    lastReconciled: admin.firestore.FieldValue.serverTimestamp()
  }, { merge: true });
}

async function run(): Promise<void> {
  logger.info("Reconciling partner/org stats...");

  const orgsSnap = await db.collection("organizations")
    .where("status", "in", ["approved", "active"])
    .get();

  logger.info(`Found ${orgsSnap.size} organizations to reconcile`);

  let successCount = 0;
  let errorCount = 0;

  for (const orgDoc of orgsSnap.docs) {
    try {
      await reconcileOrgStats(orgDoc.id);
      successCount++;
    } catch (error) {
      logger.error(`Failed to reconcile stats for org ${orgDoc.id}`, { error });
      errorCount++;
    }
  }

  logger.info("Partner stats reconciliation complete", {
    total: orgsSnap.size,
    success: successCount,
    errors: errorCount
  });
}

export const calculatePartnerStatsTask: MidnightTask = {
  name: "calculatePartnerStats",
  description: "Reconciles partner/org stats (activeChallenges, totalChallenges, totalParticipants, totalSubmissions, totalPrizePool) from source data",
  enabled: true,
  run
};
