import { 
  type User, 
  type InsertUser, 
  type Quote, 
  type InsertQuote,
  type Activity,
  type InsertActivity,
  type DailyQuote,
  type InsertDailyQuote,
  type UserStats,
  users,
  quotes,
  activities,
  dailyQuotes
} from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  getUserBySession(): Promise<User>;

  // Quote operations
  createQuote(quote: InsertQuote): Promise<Quote>;
  getQuotesByUser(userId: string): Promise<Quote[]>;
  getLatestQuote(userId: string): Promise<Quote | undefined>;

  // Activity operations
  createActivity(activity: InsertActivity): Promise<Activity>;
  getActivitiesByUser(userId: string, limit?: number): Promise<Activity[]>;

  // Daily quote operations
  createDailyQuote(dailyQuote: InsertDailyQuote): Promise<DailyQuote>;
  getDailyQuote(userId: string, date: string): Promise<DailyQuote | undefined>;
  getLatestDailyQuote(userId: string): Promise<DailyQuote | undefined>;

  // Stats operations
  getUserStats(userId: string): Promise<UserStats>;
}

export class DatabaseStorage implements IStorage {
  private currentUserId: string | null = null;

  async getUserBySession(): Promise<User> {
    if (!this.currentUserId) {
      // Create a new user session
      const newUser = await this.createUser({
        name: undefined,
        age: undefined,
        gender: undefined,
        location: undefined,
        employment: undefined,
        isLocked: false,
        lockedAt: undefined,
      });
      this.currentUserId = newUser.id;
      return newUser;
    }
    
    const user = await this.getUser(this.currentUserId);
    if (!user) {
      const newUser = await this.createUser({
        name: undefined,
        age: undefined,
        gender: undefined,
        location: undefined,
        employment: undefined,
        isLocked: false,
        lockedAt: undefined,
      });
      this.currentUserId = newUser.id;
      return newUser;
    }
    
    return user;
  }

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set(updates)
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  async createQuote(insertQuote: InsertQuote): Promise<Quote> {
    const [quote] = await db
      .insert(quotes)
      .values(insertQuote)
      .returning();
    return quote;
  }

  async getQuotesByUser(userId: string): Promise<Quote[]> {
    return await db
      .select()
      .from(quotes)
      .where(eq(quotes.userId, userId))
      .orderBy(desc(quotes.createdAt));
  }

  async getLatestQuote(userId: string): Promise<Quote | undefined> {
    const [quote] = await db
      .select()
      .from(quotes)
      .where(eq(quotes.userId, userId))
      .orderBy(desc(quotes.createdAt))
      .limit(1);
    return quote || undefined;
  }

  async createActivity(insertActivity: InsertActivity): Promise<Activity> {
    const [activity] = await db
      .insert(activities)
      .values(insertActivity)
      .returning();
    return activity;
  }

  async getActivitiesByUser(userId: string, limit = 10): Promise<Activity[]> {
    return await db
      .select()
      .from(activities)
      .where(eq(activities.userId, userId))
      .orderBy(desc(activities.createdAt))
      .limit(limit);
  }

  async createDailyQuote(insertDailyQuote: InsertDailyQuote): Promise<DailyQuote> {
    const [dailyQuote] = await db
      .insert(dailyQuotes)
      .values(insertDailyQuote)
      .returning();
    return dailyQuote;
  }

  async getDailyQuote(userId: string, date: string): Promise<DailyQuote | undefined> {
    const [dailyQuote] = await db
      .select()
      .from(dailyQuotes)
      .where(and(eq(dailyQuotes.userId, userId), eq(dailyQuotes.date, date)));
    return dailyQuote || undefined;
  }

  async getLatestDailyQuote(userId: string): Promise<DailyQuote | undefined> {
    const [dailyQuote] = await db
      .select()
      .from(dailyQuotes)
      .where(eq(dailyQuotes.userId, userId))
      .orderBy(desc(dailyQuotes.createdAt))
      .limit(1);
    return dailyQuote || undefined;
  }

  async getUserStats(userId: string): Promise<UserStats> {
    const user = await this.getUser(userId);
    const userActivities = await this.getActivitiesByUser(userId, 1000);
    const userQuotes = await this.getQuotesByUser(userId);

    const numberEntries = userActivities.filter(a => a.type === 'number_entry');
    const totalEntries = numberEntries.length;
    
    // Calculate days active (unique days with activity)
    const activityDates = userActivities.map(a => 
      new Date(a.createdAt!).toDateString()
    );
    const uniqueDays = new Set(activityDates);
    const daysActive = uniqueDays.size;

    const stats: UserStats = {
      totalEntries,
      daysActive,
      isLocked: user?.isLocked || false,
    };

    if (user?.isLocked && user?.lockedAt) {
      stats.lockedAt = user.lockedAt.toISOString();
      
      // Calculate stats before unlock
      const lockDate = new Date(user.lockedAt);
      const activitiesBeforeLock = userActivities.filter(a => 
        new Date(a.createdAt!) < lockDate
      );
      
      const entriesBeforeLock = activitiesBeforeLock.filter(a => a.type === 'number_entry');
      stats.entriesBeforeUnlock = entriesBeforeLock.length;
      
      const datesBeforeLock = activitiesBeforeLock.map(a => 
        new Date(a.createdAt!).toDateString()
      );
      const uniqueDaysBeforeLock = new Set(datesBeforeLock);
      stats.daysBeforeUnlock = uniqueDaysBeforeLock.size;
    }

    return stats;
  }
}

export const storage = new DatabaseStorage();
