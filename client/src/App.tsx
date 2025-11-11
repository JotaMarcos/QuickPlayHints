import { useEffect } from "react";
import { useAudio } from "./lib/stores/useAudio";
import { JobsGame } from "./components/JobsGame";
import "@fontsource/inter";

function App() {
  const { setHitSound, setSuccessSound } = useAudio();

  useEffect(() => {
    // Initialize audio
    const hitAudio = new Audio("/sounds/hit.mp3");
    const successAudio = new Audio("/sounds/success.mp3");
    
    setHitSound(hitAudio);
    setSuccessSound(successAudio);
  }, [setHitSound, setSuccessSound]);

  return <JobsGame />;
}

export default App;
