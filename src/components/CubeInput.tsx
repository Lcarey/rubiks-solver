import React, { useState, useEffect } from 'react';
import { Color } from '../solver/converter';
import { Cube } from '../solver/cube';

export interface CubeStateInput {
  U: Color[];
  R: Color[];
  F: Color[];
  D: Color[];
  L: Color[];
  B: Color[];
}

interface CubeInputProps {
  onSolve: (state: CubeStateInput) => void;
  triggerRandomScramble?: boolean;
}

const ORDER = [Color.White, Color.Red, Color.Green, Color.Yellow, Color.Orange, Color.Blue];

const COLOR_STYLE: Record<Color, string> = {
  [Color.White]: '#FFFFFF',
  [Color.Red]: '#E02F2F',
  [Color.Green]: '#31A32F',
  [Color.Yellow]: '#FFD500',
  [Color.Orange]: '#FF8C00',
  [Color.Blue]: '#2260E6',
};

export const CubeInput: React.FC<CubeInputProps> = ({ onSolve, triggerRandomScramble }) => {
  // Initialize to solved state
  const [U, setU] = useState<Color[]>([Color.White, Color.White, Color.White, Color.White]);
  const [R, setR] = useState<Color[]>([Color.Red, Color.Red, Color.Red, Color.Red]);
  const [F, setF] = useState<Color[]>([Color.Green, Color.Green, Color.Green, Color.Green]);
  const [D, setD] = useState<Color[]>([Color.Yellow, Color.Yellow, Color.Yellow, Color.Yellow]);
  const [L, setL] = useState<Color[]>([Color.Orange, Color.Orange, Color.Orange, Color.Orange]);
  const [B, setB] = useState<Color[]>([Color.Blue, Color.Blue, Color.Blue, Color.Blue]);

  useEffect(() => {
    if (triggerRandomScramble) {
      // Generate a random valid scrambled state
      let c = new Cube();
      // Apply 20 random moves
      for (let i = 0; i < 20; i++) {
        c.applyMove(Math.floor(Math.random() * 18));
      }
      
      const newU = Array(4).fill(Color.White);
      const newR = Array(4).fill(Color.Red);
      const newF = Array(4).fill(Color.Green);
      const newD = Array(4).fill(Color.Yellow);
      const newL = Array(4).fill(Color.Orange);
      const newB = Array(4).fill(Color.Blue);

      // Define standard solved corners based on our mapping
      // 0: UBL, 1: UBR, 2: UFR, 3: UFL, 4: DFL, 5: DFR, 6: DBR, 7: DBL
      const cornerColors = [
        [Color.White, Color.Blue, Color.Orange],   // UBL
        [Color.White, Color.Red, Color.Blue],      // UBR
        [Color.White, Color.Green, Color.Red],     // UFR
        [Color.White, Color.Orange, Color.Green],  // UFL
        [Color.Yellow, Color.Green, Color.Orange], // DFL
        [Color.Yellow, Color.Red, Color.Green],    // DFR
        [Color.Yellow, Color.Blue, Color.Red],     // DBR
        [Color.Yellow, Color.Orange, Color.Blue],  // DBL
      ];
      
      const setCorner = (pos: number, c1: Color, c2: Color, c3: Color) => {
        // First color is U/D, second is "next clockwise" when looking at center.
        // For corners on U: U sticker -> 0, secondary (B/R/F/L) -> 1, tertiary (L/B/R/F) -> 2
        // Actually, let's map exactly to the converter's extractState expectation:
        // [Primary (U/D), second, third]
        if (pos === 0) { newU[0] = c1; newB[1] = c2; newL[0] = c3; } // UBL
        else if (pos === 1) { newU[1] = c1; newR[1] = c2; newB[0] = c3; } // UBR
        else if (pos === 2) { newU[3] = c1; newF[1] = c2; newR[0] = c3; } // UFR
        else if (pos === 3) { newU[2] = c1; newL[1] = c2; newF[0] = c3; } // UFL
        else if (pos === 4) { newD[0] = c1; newF[2] = c2; newL[3] = c3; } // DFL
        else if (pos === 5) { newD[1] = c1; newR[2] = c2; newF[3] = c3; } // DFR
        else if (pos === 6) { newD[3] = c1; newB[2] = c2; newR[3] = c3; } // DBR
        else if (pos === 7) { newD[2] = c1; newL[2] = c2; newB[3] = c3; } // DBL
      };

      for (let pos = 0; pos < 8; pos++) {
        const piece = c.p[pos];
        const ori = c.o[pos];
        const colors = cornerColors[piece]; // [Primary, Second, Third]
        
        // Cycle colors based on orientation
        // 0: [P, S, T]
        // 1: [S, T, P] (primary goes to third, next gets primary pos) => [Third, Primary, Second]
        // 2: [T, P, S]
        if (ori === 0) { setCorner(pos, colors[0], colors[1], colors[2]); }
        // Ori 1 means twisted clockwise, so the Primary sticker moves to the right face (second)
        // What was on left (third) moves to top (primary)
        else if (ori === 1) { setCorner(pos, colors[2], colors[0], colors[1]); }
        // Ori 2 means twisted counter-clockwise
        else if (ori === 2) { setCorner(pos, colors[1], colors[2], colors[0]); }
      }

      setU(newU); setR(newR); setF(newF); setD(newD); setL(newL); setB(newB);
    }
  }, [triggerRandomScramble]);

  const cycleColor = (currentColor: Color) => {
    const idx = ORDER.indexOf(currentColor);
    return ORDER[(idx + 1) % ORDER.length];
  };

  const handleFaceletClick = (
    faceIdx: number,
    state: Color[],
    setter: React.Dispatch<React.SetStateAction<Color[]>>
  ) => {
    const newState = [...state];
    newState[faceIdx] = cycleColor(newState[faceIdx]);
    setter(newState);
  };

  const renderFace = (
    state: Color[],
    setter: React.Dispatch<React.SetStateAction<Color[]>>,
    label: string
  ) => {
    return (
      <div className="face-container">
        <div className="face-label">{label}</div>
        <div className="face-grid">
          {state.map((color, idx) => (
            <div
              key={idx}
              className="facelet"
              style={{ backgroundColor: COLOR_STYLE[color] }}
              onClick={() => handleFaceletClick(idx, state, setter)}
            />
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="cube-input-wrapper">
      <h2>Input Scrambled Cube</h2>
      <p>Click the squares to cycle through colors until it matches your Rubik's Cube.</p>
      
      <div className="cube-net">
        <div className="net-row">
          <div className="net-spacer"></div>
          {renderFace(U, setU, 'Top (White)')}
          <div className="net-spacer"></div>
          <div className="net-spacer"></div>
        </div>
        <div className="net-row middle-row">
          {renderFace(L, setL, 'Left (Orange)')}
          {renderFace(F, setF, 'Front (Green)')}
          {renderFace(R, setR, 'Right (Red)')}
          {renderFace(B, setB, 'Back (Blue)')}
        </div>
        <div className="net-row">
          <div className="net-spacer"></div>
          {renderFace(D, setD, 'Bottom (Yellow)')}
          <div className="net-spacer"></div>
          <div className="net-spacer"></div>
        </div>
      </div>

      <button className="solve-button" onClick={() => onSolve({ U, R, F, D, L, B })}>
        Generate Solution
      </button>
    </div>
  );
};
