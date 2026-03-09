import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { CubeInput } from './components/CubeInput';
import type { CubeStateInput } from './components/CubeInput';
import { CubeViewer } from './components/CubeViewer';
import { Cube, Move } from './solver/cube';
import { explainMove } from './solver/explainer';
import { extractState, Color } from './solver/converter';
import { validateCubeState } from './solver/validator';
import { solve } from './solver/solver';
import './App.css';

const BLACK = '#1A1A1A';
const COLOR_STYLE: Record<number, string> = {
  [Color.White]: '#FFFFFF',
  [Color.Red]: '#E02F2F',
  [Color.Green]: '#31A32F',
  [Color.Yellow]: '#FFD500',
  [Color.Orange]: '#FF8C00',
  [Color.Blue]: '#2260E6',
};

// Map standard corner colors to the 6 'RoundedBoxGeometry' faces: Right, Left, Top, Bottom, Front, Back
// Standard standard piece colors:
// 0: UBL -> Top:W, Back:B, Left:O
// 1: UBR -> Top:W, Right:R, Back:B
// 2: UFR -> Top:W, Front:G, Right:R
// 3: UFL -> Top:W, Left:O, Front:G
// 4: DFL -> Bottom:Y, Front:G, Left:O
// 5: DFR -> Bottom:Y, Right:R, Front:G
// 6: DBR -> Bottom:Y, Back:B, Right:R
// 7: DBL -> Bottom:Y, Left:O, Back:B
// The pieces have 3 stickers. Using the solver logic, index 0 is U/D, index 1 is next clockwise, index 2 is next.

function getCubieMaterials(p: number[], o: number[]): string[][] {
  const materials = [];
  
  // Right(+x), Left(-x), Top(+y), Bottom(-y), Front(+z), Back(-z)
  const logicalPosFaces = [
    { right: false, left: true, top: true, bottom: false, front: false, back: true },   // 0: UBL
    { right: true, left: false, top: true, bottom: false, front: false, back: true },   // 1: UBR
    { right: true, left: false, top: true, bottom: false, front: true, back: false },   // 2: UFR
    { right: false, left: true, top: true, bottom: false, front: true, back: false },   // 3: UFL
    { right: false, left: true, top: false, bottom: true, front: true, back: false },   // 4: DFL
    { right: true, left: false, top: false, bottom: true, front: true, back: false },   // 5: DFR
    { right: true, left: false, top: false, bottom: true, front: false, back: true },   // 6: DBR
    { right: false, left: true, top: false, bottom: true, front: false, back: true },   // 7: DBL
  ];

  const pieceBaseColors = [
    [Color.White, Color.Blue, Color.Orange],   // 0: UBL
    [Color.White, Color.Red, Color.Blue],      // 1: UBR
    [Color.White, Color.Green, Color.Red],     // 2: UFR
    [Color.White, Color.Orange, Color.Green],  // 3: UFL
    [Color.Yellow, Color.Green, Color.Orange], // 4: DFL
    [Color.Yellow, Color.Red, Color.Green],    // 5: DFR
    [Color.Yellow, Color.Blue, Color.Red],     // 6: DBR
    [Color.Yellow, Color.Orange, Color.Blue],  // 7: DBL
  ];

  for (let pos = 0; pos < 8; pos++) {
    const piece = p[pos];
    const ori = o[pos];
    const baseColors = pieceBaseColors[piece];
    
    // Twist colors based on orientation
    let twistedColors = [...baseColors];
    if (ori === 1) {
      twistedColors = [baseColors[2], baseColors[0], baseColors[1]];
    } else if (ori === 2) {
      twistedColors = [baseColors[1], baseColors[2], baseColors[0]];
    }

    // Assign to actual faces based on the pos
    // twistedColors[0] is U/D, [1] is 'next clockwise', [2] is 'next'
    // Let's determine which is which based on the position
    let topColor = BLACK, bottomColor = BLACK, rightColor = BLACK, leftColor = BLACK, frontColor = BLACK, backColor = BLACK;

    const faces = logicalPosFaces[pos];
    if (faces.top) topColor = COLOR_STYLE[twistedColors[0]];
    if (faces.bottom) bottomColor = COLOR_STYLE[twistedColors[0]];

    if (pos === 0) {
      backColor = COLOR_STYLE[twistedColors[1]]; leftColor = COLOR_STYLE[twistedColors[2]];
    } else if (pos === 1) {
      rightColor = COLOR_STYLE[twistedColors[1]]; backColor = COLOR_STYLE[twistedColors[2]];
    } else if (pos === 2) {
      frontColor = COLOR_STYLE[twistedColors[1]]; rightColor = COLOR_STYLE[twistedColors[2]];
    } else if (pos === 3) {
      leftColor = COLOR_STYLE[twistedColors[1]]; frontColor = COLOR_STYLE[twistedColors[2]];
    } else if (pos === 4) {
      frontColor = COLOR_STYLE[twistedColors[1]]; leftColor = COLOR_STYLE[twistedColors[2]];
    } else if (pos === 5) {
      rightColor = COLOR_STYLE[twistedColors[1]]; frontColor = COLOR_STYLE[twistedColors[2]];
    } else if (pos === 6) {
      backColor = COLOR_STYLE[twistedColors[1]]; rightColor = COLOR_STYLE[twistedColors[2]];
    } else if (pos === 7) {
      leftColor = COLOR_STYLE[twistedColors[1]]; backColor = COLOR_STYLE[twistedColors[2]];
    }

    materials.push([rightColor, leftColor, topColor, bottomColor, frontColor, backColor]);
  }
  
  return materials;
}

function App() {
  const [appState, setAppState] = useState<'input' | 'solving' | 'solved'>('input');
  const [errorMsg, setErrorMsg] = useState('');
  
  const [solution, setSolution] = useState<Move[]>([]);
  const [currentMoveIdx, setCurrentMoveIdx] = useState(-1);
  const [cubieColors, setCubieColors] = useState<string[][]>([]);
  
  // We need a ref to access the component's state from parent, or lift state up.
  // We'll pass random state down if needed.
  const [scrambleTrigger, setScrambleTrigger] = useState(0);

  const handleSolve = (input: CubeStateInput) => {
    setErrorMsg('');
    try {
      const { p, o } = extractState(input.U, input.R, input.F, input.D, input.L, input.B);
      validateCubeState(p, o);
      
      const cube = new Cube();
      // override state
      (cube as any).p = p;
      (cube as any).o = o;

      const moves = solve(cube);
      
      setCubieColors(getCubieMaterials(p, o));
      setSolution(moves);
      setCurrentMoveIdx(moves.length > 0 ? 0 : -1);
      setAppState(moves.length > 0 ? 'solving' : 'solved');

    } catch (err: any) {
      setErrorMsg('Invalid cube state: ' + err.message);
    }
  };

  const nextMove = () => {
    if (currentMoveIdx < solution.length - 1) {
      setCurrentMoveIdx(prev => prev + 1);
    } else {
      setAppState('solved');
    }
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>2x2x2 Rubik's Cube Solver</h1>
        <p>Interactive Premium Solver</p>
      </header>
      
      <main className="app-content">
        {appState === 'input' && (
          <div className="input-section">
            <CubeInput key={scrambleTrigger} triggerRandomScramble={scrambleTrigger > 0} onSolve={handleSolve} />
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button className="solve-button" style={{ backgroundColor: '#475569' }} onClick={() => setScrambleTrigger(prev => prev + 1)}>
                Random Scramble
              </button>
            </div>
            {errorMsg && <div className="error-message">{errorMsg}</div>}
          </div>
        )}

        {appState !== 'input' && (
          <div className="solver-section">
            <div className="canvas-container">
              <Canvas camera={{ position: [3, 2.5, 4], fov: 40 }}>
                <OrbitControls enablePan={false} minDistance={2} maxDistance={10} />
                <CubeViewer 
                  initialCubieColors={cubieColors}
                  moveSequence={solution}
                  currentMoveIndex={currentMoveIdx}
                  onMoveComplete={() => {}} 
                  speedMs={400}
                />
              </Canvas>
            </div>
            <div className="explanation-panel">
               {appState === 'solving' ? (
                 <>
                   <h2>Step {currentMoveIdx + 1} of {solution.length}</h2>
                   <p className="instruction">{explainMove(solution[currentMoveIdx])}</p>
                   <button onClick={nextMove} className="solve-button next-button">Next Step</button>
                 </>
               ) : (
                 <>
                   <h2>Cube Solved!</h2>
                   <p>Congratulations, the Rubik's cube is solved.</p>
                   <button onClick={() => setAppState('input')} className="solve-button">Solve Another</button>
                 </>
               )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
