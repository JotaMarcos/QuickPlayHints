import { useState } from 'react';
import { Lobby } from './Lobby';
import { GameBoard } from './GameBoard';
import { useJobsGame } from '@/lib/stores/useJobsGame';

export function JobsGame() {
  const { connected, roomCode } = useJobsGame();
  const [showGame, setShowGame] = useState(false);

  const handleStart = () => {
    setShowGame(true);
  };

  if (!connected || !showGame) {
    return <Lobby onStart={handleStart} />;
  }

  return <GameBoard />;
}
