import { create } from 'zustand';
import type { JobItem, GameMessage } from '@shared/schema';

function createPairId(id1: string, id2: string): string {
  return id1 < id2 ? `${id1}|${id2}` : `${id2}|${id1}`;
}

interface JobsGameState {
  ws: WebSocket | null;
  roomCode: string;
  playerName: string;
  players: string[];
  items: JobItem[];
  matches: Set<string>;
  correctMatches: number;
  hintsUsed: number;
  totalPairs: number;
  selectedItem: string | null;
  showCelebration: boolean;
  hintMessage: string;
  connected: boolean;
  
  // Actions
  connect: (playerName: string, roomCode?: string) => void;
  disconnect: () => void;
  selectItem: (itemId: string) => void;
  requestHint: (itemId: string) => void;
  restart: () => void;
  clearCelebration: () => void;
  isPairMatched: (id1: string, id2: string) => boolean;
}

export const useJobsGame = create<JobsGameState>((set, get) => ({
  ws: null,
  roomCode: '',
  playerName: '',
  players: [],
  items: [],
  matches: new Set(),
  correctMatches: 0,
  hintsUsed: 0,
  totalPairs: 0,
  selectedItem: null,
  showCelebration: false,
  hintMessage: '',
  connected: false,
  
  connect: (playerName: string, roomCode?: string) => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${protocol}//${window.location.host}/ws`);
    
    ws.onopen = () => {
      console.log('WebSocket connected');
      ws.send(JSON.stringify({
        type: 'join',
        playerName,
        roomCode
      }));
      set({ connected: true, playerName });
    };
    
    ws.onmessage = (event) => {
      const message: GameMessage = JSON.parse(event.data);
      
      switch (message.type) {
        case 'state':
          if (message.state) {
            set({
              players: message.state.players,
              items: message.state.items,
              matches: new Set(message.state.matches),
              correctMatches: message.state.correctMatches,
              hintsUsed: message.state.hintsUsed,
              totalPairs: message.state.totalPairs
            });
          }
          if (message.roomCode) {
            set({ roomCode: message.roomCode });
          }
          break;
          
        case 'match':
          if (message.correct) {
            set({ showCelebration: true, selectedItem: null });
            setTimeout(() => {
              set({ showCelebration: false });
            }, 2000);
          } else {
            set({ selectedItem: null });
          }
          break;
          
        case 'hint':
          if (message.hint) {
            set({ hintMessage: message.hint });
            setTimeout(() => {
              set({ hintMessage: '' });
            }, 5000);
          }
          break;
          
        case 'restart':
          set({ 
            matches: new Set(),
            correctMatches: 0,
            hintsUsed: 0,
            selectedItem: null,
            showCelebration: false
          });
          break;
      }
    };
    
    ws.onclose = () => {
      console.log('WebSocket disconnected');
      set({ connected: false });
    };
    
    set({ ws, playerName });
  },
  
  disconnect: () => {
    const { ws } = get();
    if (ws) {
      ws.close();
    }
    set({ 
      ws: null, 
      connected: false,
      roomCode: '',
      players: [],
      items: [],
      matches: new Set(),
      selectedItem: null
    });
  },
  
  isPairMatched: (id1: string, id2: string) => {
    const { matches } = get();
    const pairId = createPairId(id1, id2);
    return matches.has(pairId);
  },
  
  selectItem: (itemId: string) => {
    const { selectedItem, ws } = get();
    
    if (!selectedItem) {
      set({ selectedItem: itemId });
    } else if (selectedItem === itemId) {
      set({ selectedItem: null });
    } else {
      // Check if this specific pair has already been matched
      const { isPairMatched } = get();
      if (isPairMatched(selectedItem, itemId)) {
        // Already matched, just deselect
        set({ selectedItem: null });
        return;
      }
      
      // Send match attempt
      if (ws) {
        ws.send(JSON.stringify({
          type: 'match',
          itemId1: selectedItem,
          itemId2: itemId
        }));
      }
    }
  },
  
  requestHint: (itemId: string) => {
    const { ws } = get();
    if (ws) {
      ws.send(JSON.stringify({
        type: 'hint',
        itemId1: itemId
      }));
    }
  },
  
  restart: () => {
    const { ws } = get();
    if (ws) {
      ws.send(JSON.stringify({
        type: 'restart'
      }));
    }
  },
  
  clearCelebration: () => {
    set({ showCelebration: false });
  }
}));
