import { useEffect, useRef, useState } from 'react';
import './styles/poster.css';
import { PosterCanvas } from './components/PosterCanvas.jsx';
import { TitleBlock } from './components/TitleBlock.jsx';

export function App() {
  const [canvasSize, setCanvasSize] = useState({ width: 800, height: 600 });
  const containerRef = useRef(null);

  useEffect(() => {
    function handleResize() {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      setCanvasSize({
        width: rect.width,
        height: rect.height,
      });
    }

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="poster-root">
      <div className="poster-frame">
        <TitleBlock />
        <div className="poster-canvas-container" ref={containerRef}>
          <div className="poster-hud poster-hud-top">ORBIT CLASS : BETA-VII</div>
          <div className="poster-hud poster-hud-right">LIVE DRIFT MAP</div>
          <div className="poster-hud poster-hud-bottom">FIELD NOTES / GRAVITY INDEX / PRINT 2091</div>
          <PosterCanvas width={canvasSize.width} height={canvasSize.height} />
        </div>
      </div>
    </div>
  );
}

