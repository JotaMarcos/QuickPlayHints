import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import type { GameRoom, GameMessage, JobItem } from "@shared/schema";

// Game data: Jobs and their related items
const JOBS_DATA = [
  {
    jobId: 'chef',
    job: { id: 'job-chef', name: 'Chef', type: 'job' as const, jobId: 'chef' },
    items: [
      { id: 'tool-chef', name: 'Cooking Knife', type: 'tool' as const, jobId: 'chef' },
      { id: 'skill-chef', name: 'Culinary Skills', type: 'skill' as const, jobId: 'chef' },
      { id: 'workplace-chef', name: 'Restaurant Kitchen', type: 'workplace' as const, jobId: 'chef' }
    ]
  },
  {
    jobId: 'doctor',
    job: { id: 'job-doctor', name: 'Doctor', type: 'job' as const, jobId: 'doctor' },
    items: [
      { id: 'tool-doctor', name: 'Stethoscope', type: 'tool' as const, jobId: 'doctor' },
      { id: 'skill-doctor', name: 'Medical Knowledge', type: 'skill' as const, jobId: 'doctor' },
      { id: 'workplace-doctor', name: 'Hospital', type: 'workplace' as const, jobId: 'doctor' }
    ]
  },
  {
    jobId: 'teacher',
    job: { id: 'job-teacher', name: 'Teacher', type: 'job' as const, jobId: 'teacher' },
    items: [
      { id: 'tool-teacher', name: 'Whiteboard', type: 'tool' as const, jobId: 'teacher' },
      { id: 'skill-teacher', name: 'Communication', type: 'skill' as const, jobId: 'teacher' },
      { id: 'workplace-teacher', name: 'Classroom', type: 'workplace' as const, jobId: 'teacher' }
    ]
  },
  {
    jobId: 'programmer',
    job: { id: 'job-programmer', name: 'Programmer', type: 'job' as const, jobId: 'programmer' },
    items: [
      { id: 'tool-programmer', name: 'Computer', type: 'tool' as const, jobId: 'programmer' },
      { id: 'skill-programmer', name: 'Coding', type: 'skill' as const, jobId: 'programmer' },
      { id: 'workplace-programmer', name: 'Tech Office', type: 'workplace' as const, jobId: 'programmer' }
    ]
  },
  {
    jobId: 'firefighter',
    job: { id: 'job-firefighter', name: 'Firefighter', type: 'job' as const, jobId: 'firefighter' },
    items: [
      { id: 'tool-firefighter', name: 'Fire Hose', type: 'tool' as const, jobId: 'firefighter' },
      { id: 'skill-firefighter', name: 'Bravery', type: 'skill' as const, jobId: 'firefighter' },
      { id: 'workplace-firefighter', name: 'Fire Station', type: 'workplace' as const, jobId: 'firefighter' }
    ]
  }
];

function generateGameItems(): JobItem[] {
  const allItems: JobItem[] = [];
  JOBS_DATA.forEach(jobData => {
    allItems.push(jobData.job);
    allItems.push(...jobData.items);
  });
  // Shuffle items
  return allItems.sort(() => Math.random() - 0.5);
}

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

const rooms = new Map<string, GameRoom>();
const playerRooms = new Map<WebSocket, string>();

function broadcastToRoom(roomCode: string, message: GameMessage, exclude?: WebSocket) {
  const room = rooms.get(roomCode);
  if (!room) return;
  
  room.players.forEach((ws: any) => {
    if (ws !== exclude && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(message));
    }
  });
}

function getGameState(room: GameRoom): GameMessage {
  return {
    type: 'state',
    state: {
      players: Array.from(room.players).map((ws: any) => ws.playerName || 'Player'),
      matches: Array.from(room.matches),
      correctMatches: room.correctMatches,
      hintsUsed: room.hintsUsed,
      totalPairs: JOBS_DATA.length * 3,
      items: room.items
    }
  };
}

function createPairId(id1: string, id2: string): string {
  return id1 < id2 ? `${id1}|${id2}` : `${id2}|${id1}`;
}

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws: WebSocket & { playerName?: string }) => {
    console.log('New WebSocket connection');

    ws.on('message', (data: string) => {
      try {
        const message: GameMessage = JSON.parse(data.toString());
        
        switch (message.type) {
          case 'join': {
            let roomCode = message.roomCode;
            
            // Create new room if no code provided or room doesn't exist
            if (!roomCode || !rooms.has(roomCode)) {
              roomCode = generateRoomCode();
              rooms.set(roomCode, {
                roomCode,
                players: new Set(),
                matches: new Set(),
                correctMatches: 0,
                hintsUsed: 0,
                gameStarted: false,
                items: generateGameItems()
              });
            }
            
            const room = rooms.get(roomCode)!;
            room.players.add(ws as any);
            playerRooms.set(ws, roomCode);
            ws.playerName = message.playerName || 'Player';
            
            // Send current state to the new player
            ws.send(JSON.stringify({
              ...getGameState(room),
              roomCode
            }));
            
            // Notify other players
            broadcastToRoom(roomCode, {
              type: 'state',
              state: getGameState(room).state
            }, ws);
            
            break;
          }
          
          case 'match': {
            const roomCode = playerRooms.get(ws);
            if (!roomCode) return;
            
            const room = rooms.get(roomCode);
            if (!room || !message.itemId1 || !message.itemId2) return;
            
            const item1 = room.items.find(i => i.id === message.itemId1);
            const item2 = room.items.find(i => i.id === message.itemId2);
            
            if (!item1 || !item2) return;
            
            const pairId = createPairId(message.itemId1, message.itemId2);
            
            // Check if this pair has already been matched
            if (room.matches.has(pairId)) {
              return;
            }
            
            // Check if match is correct:
            // - Must have same jobId
            // - Must be different items
            // - Exactly one must be a 'job' type (can't match tool with skill, etc.)
            const sameJob = item1.jobId === item2.jobId;
            const differentItems = item1.id !== item2.id;
            const hasJobCard = item1.type === 'job' || item2.type === 'job';
            const notBothJobs = !(item1.type === 'job' && item2.type === 'job');
            
            const correct = sameJob && differentItems && hasJobCard && notBothJobs;
            
            if (correct) {
              room.matches.add(pairId);
              room.correctMatches++;
            }
            
            // Broadcast match result to all players
            broadcastToRoom(roomCode, {
              type: 'match',
              itemId1: message.itemId1,
              itemId2: message.itemId2,
              correct
            });
            
            // Send updated state
            setTimeout(() => {
              broadcastToRoom(roomCode, getGameState(room));
            }, correct ? 1000 : 500);
            
            break;
          }
          
          case 'hint': {
            const roomCode = playerRooms.get(ws);
            if (!roomCode) return;
            
            const room = rooms.get(roomCode);
            if (!room || !message.itemId1) return;
            
            const item = room.items.find(i => i.id === message.itemId1);
            if (!item) return;
            
            // Find a valid matching item for hint
            const matchingItem = room.items.find(i => {
              if (i.jobId !== item.jobId || i.id === item.id) return false;
              
              // Must form a valid job↔item pair (one job, one non-job)
              const isValidPair = (item.type === 'job' && i.type !== 'job') || 
                                  (item.type !== 'job' && i.type === 'job');
              if (!isValidPair) return false;
              
              // Check if not already matched
              const pairId = createPairId(message.itemId1!, i.id);
              return !room.matches.has(pairId);
            });
            
            if (matchingItem) {
              room.hintsUsed++;
              ws.send(JSON.stringify({
                type: 'hint',
                hint: `Try matching with: ${matchingItem.name}`
              }));
              
              // Update state for hint count
              broadcastToRoom(roomCode, getGameState(room));
            }
            
            break;
          }
          
          case 'restart': {
            const roomCode = playerRooms.get(ws);
            if (!roomCode) return;
            
            const room = rooms.get(roomCode);
            if (!room) return;
            
            // Reset game state
            room.matches = new Set();
            room.correctMatches = 0;
            room.hintsUsed = 0;
            room.items = generateGameItems();
            
            // Broadcast restart to all players
            broadcastToRoom(roomCode, {
              type: 'restart'
            });
            
            // Send new state
            setTimeout(() => {
              broadcastToRoom(roomCode, getGameState(room));
            }, 100);
            
            break;
          }
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });

    ws.on('close', () => {
      const roomCode = playerRooms.get(ws);
      if (roomCode) {
        const room = rooms.get(roomCode);
        if (room) {
          room.players.delete(ws as any);
          
          // Clean up empty rooms
          if (room.players.size === 0) {
            rooms.delete(roomCode);
          } else {
            // Notify remaining players
            broadcastToRoom(roomCode, getGameState(room));
          }
        }
        playerRooms.delete(ws);
      }
    });
  });

  return httpServer;
}
