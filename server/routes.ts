import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  profileUpdateSchema, 
  numberEntrySchema,
  type UserStats 
} from "@shared/schema";
import { z } from "zod";

// Quote API integration
interface QuoteAPIResponse {
  _id: string;
  content: string;
  author: string;
  tags: string[];
}

async function fetchQuoteFromAPI(): Promise<QuoteAPIResponse> {
  try {
    const response = await fetch('https://api.quotable.io/random?minLength=50&tags=motivational,inspirational,wisdom,success,life');
    if (!response.ok) {
      throw new Error('Quote API request failed');
    }
    return await response.json();
  } catch (error) {
    // Fallback quotes if API fails
    const fallbackQuotes = [
      {
        _id: 'fallback-1',
        content: 'The journey of a thousand miles begins with one step.',
        author: 'Lao Tzu',
        tags: ['wisdom', 'motivation']
      },
      {
        _id: 'fallback-2',
        content: 'Success is not final, failure is not fatal: it is the courage to continue that counts.',
        author: 'Winston Churchill',
        tags: ['success', 'courage']
      },
      {
        _id: 'fallback-3',
        content: 'The only way to do great work is to love what you do.',
        author: 'Steve Jobs',
        tags: ['work', 'passion']
      }
    ];
    
    return fallbackQuotes[Math.floor(Math.random() * fallbackQuotes.length)];
  }
}

function personalizeQuote(quote: QuoteAPIResponse, user: any): { text: string; author: string; category: string } {
  let personalizedText = quote.content;
  let personalizedAuthor = quote.author;
  
  // Only add personalization to the text, never modify author attribution
  // Adjust quote based on employment status with additional encouragement
  if (user.employment === 'student') {
    personalizedText += ' Remember, every expert was once a beginner.';
  } else if (user.employment === 'unemployed') {
    personalizedText += ' Every ending is a new beginning.';
  } else if (user.employment === 'employed') {
    personalizedText += ' Excellence is not a skill, it\'s an attitude.';
  }
  
  const category = quote.tags[0] || 'inspiration';
  
  return {
    text: personalizedText,
    author: personalizedAuthor, // Keep original author attribution
    category: category.charAt(0).toUpperCase() + category.slice(1)
  };
}

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Get current user and stats
  app.get("/api/user", async (req, res) => {
    try {
      const user = await storage.getUserBySession();
      const stats = await storage.getUserStats(user.id);
      res.json({ user, stats });
    } catch (error) {
      res.status(500).json({ message: "Failed to get user data" });
    }
  });

  // Update user profile
  app.post("/api/user/profile", async (req, res) => {
    try {
      const validatedData = profileUpdateSchema.parse(req.body);
      const user = await storage.getUserBySession();
      
      const updatedUser = await storage.updateUser(user.id, validatedData);
      if (!updatedUser) {
        return res.status(404).json({ message: "User not found" });
      }

      // Log profile update activity
      await storage.createActivity({
        userId: user.id,
        type: 'profile_update',
        description: 'Updated profile information',
        metadata: validatedData,
      });

      res.json({ user: updatedUser });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid profile data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // Submit number and get quote
  app.post("/api/quotes/generate", async (req, res) => {
    try {
      const validatedData = numberEntrySchema.parse(req.body);
      const user = await storage.getUserBySession();
      
      // Check if user is already locked
      if (user.isLocked) {
        return res.status(400).json({ message: "User is in locked mode" });
      }

      const { number } = validatedData;

      // Log number entry activity
      await storage.createActivity({
        userId: user.id,
        type: 'number_entry',
        description: `Entered number ${number}`,
        metadata: { number },
      });

      // Check if number is 3 (special case)
      if (number === 3) {
        // Lock the user
        const lockedUser = await storage.updateUser(user.id, {
          isLocked: true,
          lockedAt: new Date(),
        });

        // Generate first daily quote for locked user
        const quoteData = await fetchQuoteFromAPI();
        const personalizedQuote = personalizeQuote(quoteData, user);
        
        const today = new Date().toISOString().split('T')[0];
        await storage.createDailyQuote({
          userId: user.id,
          text: personalizedQuote.text,
          author: personalizedQuote.author,
          category: personalizedQuote.category,
          date: today,
        });

        const stats = await storage.getUserStats(user.id);
        
        return res.json({ 
          locked: true, 
          user: lockedUser, 
          stats,
          dailyQuote: personalizedQuote
        });
      }

      // Generate regular quote
      const quoteData = await fetchQuoteFromAPI();
      const personalizedQuote = personalizeQuote(quoteData, user);
      
      const quote = await storage.createQuote({
        userId: user.id,
        text: personalizedQuote.text,
        author: personalizedQuote.author,
        category: personalizedQuote.category,
        numberEntered: number,
        isPersonalized: !!(user.name || user.age || user.gender || user.location || user.employment),
      });

      res.json({ quote });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid number", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to generate quote" });
    }
  });

  // Get daily quote for locked users
  app.get("/api/quotes/daily", async (req, res) => {
    try {
      const user = await storage.getUserBySession();
      
      if (!user.isLocked) {
        return res.status(400).json({ message: "User is not in locked mode" });
      }

      const today = new Date().toISOString().split('T')[0];
      let dailyQuote = await storage.getDailyQuote(user.id, today);
      
      // If no daily quote for today, generate one
      if (!dailyQuote) {
        const quoteData = await fetchQuoteFromAPI();
        const personalizedQuote = personalizeQuote(quoteData, user);
        
        dailyQuote = await storage.createDailyQuote({
          userId: user.id,
          text: personalizedQuote.text,
          author: personalizedQuote.author,
          category: personalizedQuote.category,
          date: today,
        });
      }

      res.json({ dailyQuote });
    } catch (error) {
      res.status(500).json({ message: "Failed to get daily quote" });
    }
  });

  // Get recent activities
  app.get("/api/activities", async (req, res) => {
    try {
      const user = await storage.getUserBySession();
      const activities = await storage.getActivitiesByUser(user.id, 5);
      res.json({ activities });
    } catch (error) {
      res.status(500).json({ message: "Failed to get activities" });
    }
  });

  // Update user notifications
  app.post("/api/user/notifications", async (req, res) => {
    try {
      const { notificationsEnabled, notificationTime } = req.body;
      const user = await storage.getUserBySession();
      
      const updatedUser = await storage.updateUser(user.id, {
        notificationsEnabled: notificationsEnabled || false,
        notificationTime: notificationTime || null,
      });

      if (!updatedUser) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json({ user: updatedUser });
    } catch (error) {
      res.status(500).json({ message: "Failed to update notifications" });
    }
  });

  // Get latest quote
  app.get("/api/quotes/latest", async (req, res) => {
    try {
      const user = await storage.getUserBySession();
      
      if (user.isLocked) {
        const dailyQuote = await storage.getLatestDailyQuote(user.id);
        return res.json({ quote: dailyQuote, isDaily: true });
      }
      
      const quote = await storage.getLatestQuote(user.id);
      res.json({ quote, isDaily: false });
    } catch (error) {
      res.status(500).json({ message: "Failed to get latest quote" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
