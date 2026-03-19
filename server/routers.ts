import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { storagePut } from "./storage";
import { TRPCError } from "@trpc/server";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
        message: "Logged out successfully",
      } as const;
    }),
  }),

  // ============ Schools ============
  schools: router({
    list: publicProcedure
      .input(z.object({
        district: z.string().optional(),
        type: z.enum(['direct_subsidy', 'private']).optional(),
        tuitionMin: z.number().optional(),
        tuitionMax: z.number().optional(),
        search: z.string().optional(),
        religion: z.string().optional(),
        genderType: z.enum(['coed', 'boys', 'girls']).optional(),
      }).optional())
      .query(async ({ input }) => {
        return await db.getSchools(input || {});
      }),

    getById: publicProcedure
      .input(z.number())
      .query(async ({ input }) => {
        const school = await db.getSchoolById(input);
        if (!school) throw new TRPCError({ code: 'NOT_FOUND' });
        return school;
      }),

    create: protectedProcedure
      .input(z.object({
        name: z.string(),
        district: z.string(),
        type: z.enum(['direct_subsidy', 'private']),
        religion: z.string().optional(),
        genderType: z.enum(['coed', 'boys', 'girls']).optional(),
        tuitionMin: z.number().optional(),
        tuitionMax: z.number().optional(),
        address: z.string().optional(),
        phone: z.string().optional(),
        website: z.string().optional(),
        description: z.string().optional(),
        imageUrl: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return await db.createSchool({
          ...input,
          tuitionMin: input.tuitionMin?.toString(),
          tuitionMax: input.tuitionMax?.toString(),
        });
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        district: z.string().optional(),
        type: z.enum(['direct_subsidy', 'private']).optional(),
        religion: z.string().optional(),
        genderType: z.enum(['coed', 'boys', 'girls']).optional(),
        tuitionMin: z.number().optional(),
        tuitionMax: z.number().optional(),
        address: z.string().optional(),
        phone: z.string().optional(),
        website: z.string().optional(),
        description: z.string().optional(),
        imageUrl: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        const { id, tuitionMin, tuitionMax, ...data } = input;
        return await db.updateSchool(id, {
          ...data,
          tuitionMin: tuitionMin?.toString(),
          tuitionMax: tuitionMax?.toString(),
        });
      }),

    delete: protectedProcedure
      .input(z.number())
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return await db.deleteSchool(input);
      }),
  }),

  // ============ Reviews ============
  reviews: router({
    create: protectedProcedure
      .input(z.object({
        schoolId: z.number(),
        rating: z.number().min(1).max(5),
        title: z.string().optional(),
        content: z.string(),
        parentIdentity: z.enum(['current_student_parent', 'open_day_visitor', 'interview_visitor', 'other']),
        imageUrls: z.array(z.string()).optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const { imageUrls, ...reviewData } = input;
        const review = await db.createReview({
          ...reviewData,
          userId: ctx.user.id,
          imageUrls: imageUrls ? JSON.stringify(imageUrls) : null,
        });

        // Add points to user
        await db.addUserPoints(ctx.user.id, 10);

        // Update leaderboard
        const userReviews = await db.getUserReviews(ctx.user.id);
        const userPoints = await db.getUserPoints(ctx.user.id);
        if (userPoints) {
          await db.updateLeaderboard({
            userId: ctx.user.id,
            userName: ctx.user.name || 'Anonymous',
            userEmail: ctx.user.email || '',
            reviewCount: userReviews.length,
            totalPoints: userPoints.totalPoints || 0,
          });
        }

        return review;
      }),

    getBySchoolId: publicProcedure
      .input(z.number())
      .query(async ({ input }) => {
        return await db.getReviewsBySchoolId(input);
      }),

    getUserReviews: protectedProcedure
      .query(async ({ ctx }) => {
        return await db.getUserReviews(ctx.user.id);
      }),

    delete: protectedProcedure
      .input(z.number())
      .mutation(async ({ input, ctx }) => {
        const review = await db.getReviewById(input);
        if (!review || (review.userId !== ctx.user.id && ctx.user?.role !== "admin")) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return await db.deleteReview(input);
      }),
  }),

  // ============ User Points ============
  userPoints: router({
    getBalance: protectedProcedure
      .query(async ({ ctx }) => {
        const points = await db.getUserPoints(ctx.user.id);
        return points || { userId: ctx.user.id, totalPoints: 0, availablePoints: 0, usedPoints: 0, createdAt: new Date(), updatedAt: new Date() };
      }),
  }),

  // ============ Gifts ============
  gifts: router({
    list: publicProcedure
      .query(async () => {
        return await db.getGifts();
      }),

    create: protectedProcedure
      .input(z.object({
        name: z.string(),
        description: z.string(),
        requiredPoints: z.number(),
        imageUrl: z.string().optional(),
        category: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return await db.createGift({
          ...input,
          isActive: true,
        });
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        requiredPoints: z.number().optional(),
        imageUrl: z.string().optional(),
        category: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        const { id, ...data } = input;
        return await db.updateGift(id, data);
      }),

    delete: protectedProcedure
      .input(z.number())
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return await db.deleteGift(input);
      }),
  }),

  // ============ Redemptions ============
  redemptions: router({
    create: protectedProcedure
      .input(z.object({
        giftId: z.number(),
      }))
      .mutation(async ({ input, ctx }) => {
        const gift = await db.getGiftById(input.giftId);
        if (!gift) throw new TRPCError({ code: 'NOT_FOUND' });

        const userPts = await db.getUserPoints(ctx.user.id);
        if (!userPts || !userPts.availablePoints || userPts.availablePoints < gift.requiredPoints) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Insufficient points' });
        }

        await db.deductUserPoints(ctx.user.id, gift.requiredPoints);
        return await db.createRedemption({
          userId: ctx.user.id,
          giftId: input.giftId,
          pointsUsed: gift.requiredPoints,
          userEmail: ctx.user.email,
        });
      }),

    getUserRedemptions: protectedProcedure
      .query(async ({ ctx }) => {
        return await db.getRedemptionsByUserId(ctx.user.id);
      }),

    getPending: protectedProcedure
      .query(async ({ ctx }) => {
        if (ctx.user?.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return await db.getPendingRedemptions();
      }),

    updateStatus: protectedProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(['pending', 'approved', 'sent', 'cancelled']),
        notes: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return await db.updateRedemptionStatus(input.id, input.status, input.notes);
      }),
  }),

  // ============ Announcements ============
  announcements: router({
    list: publicProcedure
      .query(async () => {
        return await db.getActiveAnnouncements();
      }),

    getAll: protectedProcedure
      .query(async ({ ctx }) => {
        if (ctx.user?.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return await db.getAllAnnouncements();
      }),

    getById: publicProcedure
      .input(z.number())
      .query(async ({ input }) => {
        return await db.getAnnouncementById(input);
      }),

    create: protectedProcedure
      .input(z.object({
        title: z.string(),
        content: z.string(),
        category: z.string().optional(),
        imageUrl: z.string().optional(),
        isPinned: z.boolean().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return await db.createAnnouncement({
          ...input,
          isActive: true,
        });
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        content: z.string().optional(),
        category: z.string().optional(),
        imageUrl: z.string().optional(),
        isPinned: z.boolean().optional(),
        isActive: z.boolean().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        const { id, ...data } = input;
        return await db.updateAnnouncement(id, data);
      }),

    delete: protectedProcedure
      .input(z.number())
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return await db.deleteAnnouncement(input);
      }),
  }),

  // ============ Leaderboard ============
  leaderboard: router({
    list: publicProcedure
      .input(z.object({
        limit: z.number().optional(),
      }).optional())
      .query(async ({ input }) => {
        return await db.getLeaderboard(input?.limit || 10);
      }),

    getUserRank: protectedProcedure
      .query(async ({ ctx }) => {
        const rank = await db.getUserLeaderboardRank(ctx.user.id);
        return rank || { id: 0, userId: ctx.user.id, userName: ctx.user?.name || null, userEmail: ctx.user?.email || null, reviewCount: 0, totalPoints: 0, rank: 0, updatedAt: new Date() };
      }),
  }),
});

export type AppRouter = typeof appRouter;
