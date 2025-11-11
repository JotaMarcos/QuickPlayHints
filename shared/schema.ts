import { pgTable, text, serial, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Game types for Jobs Connection game
export interface JobItem {
  id: string;
  name: string;
  type: 'job' | 'tool' | 'skill' | 'workplace';
  jobId: string; // Which job this item belongs to
  description?: string;
}

export interface GameRoom {
  roomCode: string;
  players: Set<string>;
  matches: Set<string>; // Store unique pair IDs like "job-chef|tool-chef"
  correctMatches: number;
  hintsUsed: number;
  gameStarted: boolean;
  items: JobItem[];
}

export interface GameMessage {
  type: 'join' | 'match' | 'hint' | 'celebrate' | 'restart' | 'state';
  roomCode?: string;
  playerName?: string;
  itemId1?: string;
  itemId2?: string;
  correct?: boolean;
  hint?: string;
  state?: {
    players: string[];
    matches: string[]; // Array of pair IDs
    correctMatches: number;
    hintsUsed: number;
    totalPairs: number;
    items: JobItem[];
  };
}
