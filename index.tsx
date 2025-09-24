import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';

// --- Type Definitions ---
type Player = 'X' | 'O' | null;
type BoardState = Player[];

// --- Helper Function to Calculate Winner ---
const calculateWinner = (squares: BoardState): { winner: Player; line: number[] | null } => {
  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
    [0, 4, 8], [2, 4, 6],             // diagonals
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { winner: squares[a], line: lines[i] };
    }
  }
  return { winner: null, line: null };
};


// --- Components ---

// Square Component
interface SquareProps {
  value: Player;
  onClick: () => void;
  isWinning: boolean;
}

const Square: React.FC<SquareProps> = ({ value, onClick, isWinning }) => {
  const textColor = value === 'X' ? 'text-blue-600' : 'text-cyan-500';
  const winningClass = isWinning ? 'bg-sky-200 animate-pulse' : 'bg-white hover:bg-sky-100';
  return (
    <button
      className={`w-24 h-24 md:w-32 md:h-32 border border-sky-500 flex items-center justify-center text-6xl md:text-7xl font-bold transition duration-200 ease-in-out ${textColor} ${winningClass}`}
      onClick={onClick}
      aria-label={`Square ${value || 'empty'}`}
    >
      {value}
    </button>
  );
};


// Board Component
interface BoardProps {
  squares: BoardState;
  onClick: (i: number) => void;
  winningLine: number[] | null;
}

const Board: React.FC<BoardProps> = ({ squares, onClick, winningLine }) => {
  return (
    <div className="grid grid-cols-3 grid-rows-3 gap-1 bg-sky-500 shadow-lg rounded-lg overflow-hidden">
      {Array(9).fill(null).map((_, i) => (
         <Square
            key={i}
            value={squares[i]}
            onClick={() => onClick(i)}
            isWinning={winningLine?.includes(i) || false}
          />
      ))}
    </div>
  );
};


// Scoreboard Component
interface ScoreboardProps {
    scores: { X: number; O: number };
    turn: Player;
}

const Scoreboard: React.FC<ScoreboardProps> = ({ scores, turn }) => {
    const xTurnClass = turn === 'X' ? 'border-blue-500' : 'border-transparent';
    const oTurnClass = turn === 'O' ? 'border-cyan-500' : 'border-transparent';

    return (
        <div className="flex justify-around w-full max-w-sm mb-6 bg-white p-4 rounded-lg shadow-md">
            <div className={`text-center p-2 border-b-4 transition-all duration-300 ${xTurnClass}`}>
                <p className="text-xl font-semibold text-blue-600">Player X</p>
                <p className="text-4xl font-bold text-slate-800">{scores.X}</p>
            </div>
            <div className={`text-center p-2 border-b-4 transition-all duration-300 ${oTurnClass}`}>
                <p className="text-xl font-semibold text-cyan-500">Player O</p>
                <p className="text-4xl font-bold text-slate-800">{scores.O}</p>
            </div>
        </div>
    );
};


// Main App Component
const App: React.FC = () => {
  const [board, setBoard] = useState<BoardState>(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState<boolean>(true);
  const [scores, setScores] = useState<{ X: number; O: number }>({ X: 0, O: 0 });
  
  const { winner, line: winningLine } = calculateWinner(board);
  const isDraw = !winner && board.every(square => square !== null);

  const handleClick = (i: number) => {
    if (winner || board[i]) {
      return;
    }
    const newBoard = [...board];
    newBoard[i] = isXNext ? 'X' : 'O';
    setBoard(newBoard);
    setIsXNext(!isXNext);
  };

  useEffect(() => {
    if (winner) {
        setScores(prevScores => ({
            ...prevScores,
            [winner]: prevScores[winner as 'X' | 'O'] + 1
        }));
    }
  }, [winner]);

  const handleRestart = () => {
    setBoard(Array(9).fill(null));
  };

  const handleNewGame = () => {
    setScores({ X: 0, O: 0 });
    setBoard(Array(9).fill(null));
    setIsXNext(true);
  };

  let status;
  if (winner) {
    status = `Winner: ${winner}!`;
  } else if (isDraw) {
    status = "It's a Draw!";
  } else {
    status = `Next player: ${isXNext ? 'X' : 'O'}`;
  }

  const statusColor = winner === 'X' ? 'text-blue-600' : winner === 'O' ? 'text-cyan-600' : 'text-slate-800';
  const currentTurn = winner || isDraw ? null : (isXNext ? 'X' : 'O');

  return (
    <main className="min-h-screen bg-sky-100 flex flex-col items-center justify-center p-4 font-sans text-slate-800">
      <div className="flex flex-col items-center bg-white p-6 md:p-10 rounded-2xl shadow-2xl shadow-sky-200/50">
        <h1 className="text-5xl font-bold text-slate-800 mb-2">Tic Tac Toe</h1>
        <p className="text-sm text-gray-400 tracking-wider font-semibold uppercase mb-1">Microsoft product</p>
        <p className="text-slate-500 mb-6">First to 3 in a row wins!</p>
        
        <Scoreboard scores={scores} turn={currentTurn} />
        
        <Board squares={board} onClick={handleClick} winningLine={winningLine} />
        
        <div className="mt-8 text-center">
          <p className={`text-3xl font-semibold mb-6 h-9 transition-all ${statusColor}`}>{status}</p>
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={handleRestart}
              className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-75 transition-transform transform hover:scale-105"
              aria-label="Start the next round"
            >
              Next Round
            </button>
            <button
              onClick={handleNewGame}
              className="px-8 py-3 bg-sky-700 text-white font-semibold rounded-lg shadow-md hover:bg-sky-800 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-opacity-75 transition-transform transform hover:scale-105"
              aria-label="Start a new game with scores reset to zero"
            >
              New Game
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};

// --- Render App ---
const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<React.StrictMode><App /></React.StrictMode>);
}
