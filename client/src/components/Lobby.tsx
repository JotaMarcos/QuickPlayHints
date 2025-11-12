import { useState } from 'react';
import { useJobsGame } from '@/lib/stores/useJobsGame';
import { useAudio } from '@/lib/stores/useAudio';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Users, Play, Volume2, VolumeX } from 'lucide-react';

interface LobbyProps {
  onStart: () => void;
}

export function Lobby({ onStart }: LobbyProps) {
  const [playerName, setPlayerName] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [isJoining, setIsJoining] = useState(false);
  const { connect, connected, roomCode: currentRoomCode, players } = useJobsGame();
  const { isMuted, toggleMute } = useAudio();

  const handleCreateRoom = () => {
    if (playerName.trim()) {
      connect(playerName.trim());
    }
  };

  const handleJoinRoom = () => {
    if (playerName.trim() && roomCode.trim()) {
      connect(playerName.trim(), roomCode.trim().toUpperCase());
    }
  };

  const handleCopyRoomCode = () => {
    if (currentRoomCode) {
      const url = `${window.location.origin}?room=${currentRoomCode}`;
      navigator.clipboard.writeText(url);
    }
  };

  if (connected && currentRoomCode) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
        <Button
          onClick={toggleMute}
          variant="outline"
          size="icon"
          className="fixed top-4 right-4 rounded-lg z-10"
          title={isMuted ? "Unmute sounds" : "Mute sounds"}
        >
          {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </Button>
        <Card className="w-full max-w-md shadow-xl">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold text-gray-800">Room Ready!</CardTitle>
            <CardDescription className="text-lg mt-2">Share this code with friends</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center">
              <div className="text-5xl font-bold text-indigo-600 tracking-wider bg-indigo-50 py-4 px-6 rounded-lg">
                {currentRoomCode}
              </div>
              <Button
                onClick={handleCopyRoomCode}
                variant="outline"
                className="mt-3"
              >
                Copy Share Link
              </Button>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-center gap-2 text-gray-700 mb-2">
                <Users className="h-5 w-5" />
                <span className="font-semibold">Players ({players.length})</span>
              </div>
              <div className="space-y-1">
                {players.map((player, i) => (
                  <div key={i} className="text-sm text-gray-600 pl-7">
                    {player}
                  </div>
                ))}
              </div>
            </div>

            <Button 
              onClick={onStart} 
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-6 text-lg"
            >
              <Play className="mr-2 h-5 w-5" />
              Start Game
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Button
        onClick={toggleMute}
        variant="outline"
        size="icon"
        className="fixed top-4 right-4 rounded-lg z-10"
        title={isMuted ? "Unmute sounds" : "Mute sounds"}
      >
        {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
      </Button>
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="text-center">
          <CardTitle className="text-4xl font-bold text-gray-800">Jobs Connection</CardTitle>
          <CardDescription className="text-lg mt-2">
            Match careers with their tools, skills, and workplaces
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Your Name
            </label>
            <Input
              type="text"
              placeholder="Enter your name"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              className="text-lg"
              onKeyPress={(e) => e.key === 'Enter' && !isJoining && handleCreateRoom()}
            />
          </div>

          {!isJoining ? (
            <div className="space-y-3">
              <Button 
                onClick={handleCreateRoom}
                disabled={!playerName.trim()}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-6 text-lg"
              >
                Create New Room
              </Button>
              
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">or</span>
                </div>
              </div>

              <Button 
                onClick={() => setIsJoining(true)}
                variant="outline"
                className="w-full py-6 text-lg"
              >
                Join Existing Room
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Room Code
                </label>
                <Input
                  type="text"
                  placeholder="Enter 6-digit code"
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                  className="text-lg uppercase text-center tracking-wider"
                  maxLength={6}
                  onKeyPress={(e) => e.key === 'Enter' && handleJoinRoom()}
                />
              </div>
              
              <Button 
                onClick={handleJoinRoom}
                disabled={!playerName.trim() || roomCode.length !== 6}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-6 text-lg"
              >
                Join Room
              </Button>

              <Button 
                onClick={() => setIsJoining(false)}
                variant="ghost"
                className="w-full"
              >
                Back
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
