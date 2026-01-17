// Quick test of AI logic
// Simulating the losing board state

// Board state after move 4:
// X | _ | O
// X | O | _
// _ | _ | _

// This is when AI should block at position 6

const board = ['X', '', 'O', 'X', 'O', '', '', '', ''];
console.log('Board state:');
console.log(board[0], '|', board[1], '|', board[2]);
console.log(board[3], '|', board[4], '|', board[5]);
console.log(board[6], '|', board[7], '|', board[8]);

console.log('\nX has two in left column (0, 3), AI MUST block at 6');
console.log('Available moves:', board.map((v, i) => v === '' ? i : null).filter(v => v !== null));
