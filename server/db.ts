import { eq, and, gte, lte, like, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, schools, reviews, userPoints, gifts, redemptions, announcements, InsertSchool, InsertReview, InsertGift, InsertRedemption, InsertAnnouncement, leaderboard, InsertLeaderboard } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(userId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ============ Schools ============

export async function getSchools(filters?: {
  district?: string;
  type?: 'direct_subsidy' | 'private';
  tuitionMin?: number;
  tuitionMax?: number;
  search?: string;
  religion?: string;
  genderType?: 'coed' | 'boys' | 'girls';
}) {
  const db = await getDb();
  if (!db) return [];

  const conditions = [];

  if (filters?.district) {
    conditions.push(eq(schools.district, filters.district));
  }
  if (filters?.type) {
    conditions.push(eq(schools.type, filters.type));
  }
  if (filters?.tuitionMin !== undefined) {
    conditions.push(gte(schools.tuitionMax, filters.tuitionMin.toString()));
  }
  if (filters?.tuitionMax !== undefined) {
    conditions.push(lte(schools.tuitionMin, filters.tuitionMax.toString()));
  }
  if (filters?.search) {
    conditions.push(like(schools.name, `%${filters.search}%`));
  }
  if (filters?.religion) {
    conditions.push(eq(schools.religion, filters.religion));
  }
  if (filters?.genderType) {
    conditions.push(eq(schools.genderType, filters.genderType));
  }

  if (conditions.length > 0) {
    return await db.select().from(schools).where(and(...conditions)).orderBy(desc(schools.averageRating));
  }

  return await db.select().from(schools).orderBy(desc(schools.averageRating));
}

export async function getSchoolById(schoolId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(schools).where(eq(schools.id, schoolId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createSchool(data: InsertSchool) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(schools).values(data);
  return result;
}

export async function updateSchool(schoolId: number, data: Partial<InsertSchool>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.update(schools).set(data).where(eq(schools.id, schoolId));
}

export async function deleteSchool(schoolId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.delete(schools).where(eq(schools.id, schoolId));
}

// ============ Reviews ============

export async function getReviewsBySchoolId(schoolId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(reviews)
    .where(and(eq(reviews.schoolId, schoolId), eq(reviews.isApproved, true)))
    .orderBy(desc(reviews.createdAt));
}

export async function createReview(data: InsertReview) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(reviews).values(data);
  return result;
}

export async function getUserReviewsBySchoolId(userId: number, schoolId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(reviews)
    .where(and(eq(reviews.userId, userId), eq(reviews.schoolId, schoolId)))
    .limit(1);
}

// ============ User Points ============

export async function getUserPoints(userId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(userPoints).where(eq(userPoints.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function initializeUserPoints(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const existing = await getUserPoints(userId);
  if (existing) return existing;

  await db.insert(userPoints).values({
    userId,
    totalPoints: 0,
    availablePoints: 0,
    usedPoints: 0,
  });

  return await getUserPoints(userId);
}

export async function addUserPoints(userId: number, points: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const userPts = await getUserPoints(userId);
  if (!userPts) {
    await initializeUserPoints(userId);
  }

  return await db.update(userPoints)
    .set({
      totalPoints: (userPts?.totalPoints ?? 0) + points,
      availablePoints: (userPts?.availablePoints ?? 0) + points,
    })
    .where(eq(userPoints.userId, userId));
}

export async function deductUserPoints(userId: number, points: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const userPts = await getUserPoints(userId);
  if (!userPts || !userPts.availablePoints || userPts.availablePoints < points) {
    throw new Error("Insufficient points");
  }

  return await db.update(userPoints)
    .set({
      availablePoints: (userPts.availablePoints ?? 0) - points,
      usedPoints: (userPts.usedPoints ?? 0) + points,
    })
    .where(eq(userPoints.userId, userId));
}

// ============ Gifts ============

export async function getGifts() {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(gifts)
    .where(eq(gifts.isActive, true))
    .orderBy(gifts.requiredPoints);
}

export async function getGiftById(giftId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(gifts).where(eq(gifts.id, giftId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createGift(data: InsertGift) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(gifts).values(data);
}

export async function updateGift(giftId: number, data: Partial<InsertGift>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.update(gifts).set(data).where(eq(gifts.id, giftId));
}

export async function deleteGift(giftId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.delete(gifts).where(eq(gifts.id, giftId));
}

// ============ Redemptions ============

export async function createRedemption(data: InsertRedemption) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(redemptions).values(data);
}

export async function getRedemptionsByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(redemptions)
    .where(eq(redemptions.userId, userId))
    .orderBy(desc(redemptions.createdAt));
}

export async function getPendingRedemptions() {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(redemptions)
    .where(eq(redemptions.status, 'pending'))
    .orderBy(desc(redemptions.createdAt));
}

export async function updateRedemptionStatus(redemptionId: number, status: 'pending' | 'approved' | 'sent' | 'cancelled', notes?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const updateData: Record<string, unknown> = { status };
  if (notes) updateData.adminNotes = notes;
  if (status === 'sent') updateData.sentAt = new Date();

  return await db.update(redemptions)
    .set(updateData)
    .where(eq(redemptions.id, redemptionId));
}

// ============ Announcements ============

export async function getActiveAnnouncements() {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(announcements)
    .where(eq(announcements.isActive, true))
    .orderBy(desc(announcements.isPinned), desc(announcements.publishedAt));
}

export async function getAllAnnouncements() {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(announcements)
    .orderBy(desc(announcements.isPinned), desc(announcements.publishedAt));
}

export async function getAnnouncementById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db
    .select()
    .from(announcements)
    .where(eq(announcements.id, id))
    .limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function createAnnouncement(data: InsertAnnouncement) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(announcements).values(data);
}

export async function updateAnnouncement(id: number, data: Partial<InsertAnnouncement>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(announcements).set(data).where(eq(announcements.id, id));
}

export async function deleteAnnouncement(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.delete(announcements).where(eq(announcements.id, id));
}

// ============ Leaderboard ============

export async function getLeaderboard(limit: number = 10) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(leaderboard)
    .orderBy(leaderboard.rank)
    .limit(limit);
}

export async function getUserLeaderboardRank(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(leaderboard)
    .where(eq(leaderboard.userId, userId))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateLeaderboard(data: InsertLeaderboard) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await db.select().from(leaderboard)
    .where(eq(leaderboard.userId, data.userId))
    .limit(1);
  
  if (existing.length > 0) {
    return await db.update(leaderboard)
      .set(data)
      .where(eq(leaderboard.userId, data.userId));
  } else {
    return await db.insert(leaderboard).values(data);
  }
}

export async function getUserReviews(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(reviews)
    .where(eq(reviews.userId, userId))
    .orderBy(desc(reviews.createdAt));
}

export async function getReviewById(reviewId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(reviews).where(eq(reviews.id, reviewId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function deleteReview(reviewId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.delete(reviews).where(eq(reviews.id, reviewId));
}
