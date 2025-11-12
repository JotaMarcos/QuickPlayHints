import { useJobsGame } from '@/lib/stores/useJobsGame';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Lightbulb, RotateCcw, Trophy, Users, Volume2, VolumeX } from 'lucide-react';
import { useAudio } from '@/lib/stores/useAudio';
import { useEffect } from 'react';
import Confetti from 'react-confetti';

const ITEM_COLORS = {
  job: 'bg-purple-500 hover:bg-purple-600 border-purple-600',
  tool: 'bg-blue-500 hover:bg-blue-600 border-blue-600',
  skill: 'bg-green-500 hover:bg-green-600 border-green-600',
  workplace: 'bg-orange-500 hover:bg-orange-600 border-orange-600'
};

const ITEM_LABELS = {
  job: '💼 Job',
  tool: '🔧 Tool',
  skill: '⭐ Skill',
  workplace: '🏢 Workplace'
};

export function GameBoard() {
  const {
    items,
    matches,
    correctMatches,
    hintsUsed,
    totalPairs,
    selectedItem,
    showCelebration,
    hintMessage,
    players,
    roomCode,
    selectItem,
    requestHint,
    restart,
    isPairMatched
  } = useJobsGame();
  
  const { playSuccess, playHit, isMuted, toggleMute } = useAudio();
  
  useEffect(() => {
    if (showCelebration) {
      playSuccess();
    }
  }, [showCelebration, playSuccess]);
  
  const handleSelectItem = (itemId: string) => {
    playHit();
    selectItem(itemId);
  };
  
  const handleRequestHint = (itemId: string) => {
    playHit();
    requestHint(itemId);
  };

  const isItemFullyMatched = (itemId: string) => {
    const item = items.find(i => i.id === itemId);
    if (!item) return false;
    
    if (item.type === 'job') {
      const relatedItems = items.filter(i => i.jobId === item.jobId && i.id !== itemId);
      return relatedItems.every(relatedItem => isPairMatched(itemId, relatedItem.id));
    } else {
      const jobItem = items.find(i => i.type === 'job' && i.jobId === item.jobId);
      return jobItem ? isPairMatched(itemId, jobItem.id) : false;
    }
  };

  const isGameComplete = correctMatches >= totalPairs;

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      {showCelebration && (
        <Confetti
          width={window.innerWidth}
          height={window.innerHeight}
          recycle={false}
          numberOfPieces={200}
        />
      )}
      
      <div className="max-w-6xl mx-auto space-y-4">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-lg p-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Jobs Connection</h1>
              <p className="text-sm text-gray-600">Room: <span className="font-mono font-bold text-indigo-600">{roomCode}</span></p>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-lg">
                <Users className="h-4 w-4 text-gray-600" />
                <span className="text-sm font-semibold text-gray-700">{players.length} players</span>
              </div>
              
              <div className="flex items-center gap-2 bg-indigo-100 px-4 py-2 rounded-lg">
                <Trophy className="h-4 w-4 text-indigo-600" />
                <span className="text-sm font-semibold text-indigo-700">
                  {correctMatches} / {totalPairs} matched
                </span>
              </div>
              
              <div className="flex items-center gap-2 bg-yellow-100 px-4 py-2 rounded-lg">
                <Lightbulb className="h-4 w-4 text-yellow-600" />
                <span className="text-sm font-semibold text-yellow-700">
                  {hintsUsed} hints
                </span>
              </div>
              
              <Button
                onClick={toggleMute}
                variant="outline"
                size="icon"
                className="rounded-lg"
                title={isMuted ? "Unmute sounds" : "Mute sounds"}
              >
                {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </div>

        {/* Hint Message */}
        {hintMessage && (
          <Card className="bg-yellow-50 border-yellow-200 p-4">
            <p className="text-yellow-800 font-semibold">💡 {hintMessage}</p>
          </Card>
        )}

        {/* Game Complete */}
        {isGameComplete && (
          <Card className="bg-green-50 border-green-200 p-6 text-center">
            <h2 className="text-3xl font-bold text-green-800 mb-2">🎉 Congratulations! 🎉</h2>
            <p className="text-green-700 mb-4">
              You matched all jobs! Used {hintsUsed} hints.
            </p>
            <Button
              onClick={restart}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              Play Again
            </Button>
          </Card>
        )}

        {/* Legend */}
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm font-semibold text-gray-700 mb-2">Match each job with its related items:</p>
          <div className="flex flex-wrap gap-2">
            {Object.entries(ITEM_LABELS).map(([type, label]) => (
              <div key={type} className="flex items-center gap-2 text-sm">
                <div className={`w-4 h-4 rounded ${ITEM_COLORS[type as keyof typeof ITEM_COLORS].split(' ')[0]}`}></div>
                <span className="text-gray-600">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Game Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {items.map((item) => {
            const fullyMatched = isItemFullyMatched(item.id);
            const selected = selectedItem === item.id;
            
            return (
              <div key={item.id} className="relative">
                <button
                  onClick={() => handleSelectItem(item.id)}
                  disabled={fullyMatched}
                  className={`
                    w-full aspect-square rounded-lg border-4 transition-all
                    flex flex-col items-center justify-center gap-2 p-3
                    ${fullyMatched 
                      ? 'bg-gray-200 border-gray-300 opacity-50 cursor-not-allowed' 
                      : selected
                        ? 'bg-yellow-400 border-yellow-500 shadow-lg scale-105'
                        : `${ITEM_COLORS[item.type]} text-white shadow-md`
                    }
                  `}
                >
                  <span className="text-2xl">{ITEM_LABELS[item.type].split(' ')[0]}</span>
                  <span className="text-xs sm:text-sm font-bold text-center leading-tight">
                    {item.name}
                  </span>
                  <span className="text-xs opacity-80">{ITEM_LABELS[item.type].split(' ')[1]}</span>
                </button>
                
                {selected && !fullyMatched && (
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRequestHint(item.id);
                    }}
                    size="sm"
                    variant="outline"
                    className="absolute -top-2 -right-2 bg-yellow-400 border-yellow-500 hover:bg-yellow-500 rounded-full p-2 shadow-lg"
                  >
                    <Lightbulb className="h-4 w-4 text-yellow-800" />
                  </Button>
                )}
              </div>
            );
          })}
        </div>

        {/* Instructions */}
        <Card className="bg-white p-4 text-center">
          <p className="text-sm text-gray-600">
            <span className="font-semibold">How to play:</span> Click on items to select them. 
            Match each job with its tool, skill, and workplace. Click the 💡 button for hints!
          </p>
        </Card>
      </div>
    </div>
  );
}
