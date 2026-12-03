import { parsePgn } from 'chessops/pgn';
import { Chess } from 'chessops/chess';
import { parseFen } from 'chessops/fen';
import { chessgroundDests } from 'chessops/compat';
import { makeUci } from 'chessops/util';

export function parsePGN(pgnString, increment = 0) {
    const games = parsePgn(pgnString);
    if (!games.length) throw new Error("No games found");
    const game = games[0];

    const setup = parseFen('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1').unwrap();
    let pos = Chess.fromSetup(setup).unwrap();

    const timeline = [];
    let currentNode = game.moves;
    let ply = 0;
    let currentClock = { white: 120, black: 120 }; // Start with 2 min

    while (currentNode && currentNode.data) {
        ply++;
        const moveData = currentNode.data;
        const san = moveData.san;
        const move = pos.parseSan(san);
        if (!move) break;

        const uci = makeUci(move);
        const isWhite = pos.turn === 'white';
        
        let timeTaken = 3; 
        if (moveData.comments && moveData.comments[0]) {
            const clkMatch = moveData.comments[0].match(/\[%clk\s+(\d+):(\d+):(\d+)\]/);
            if (clkMatch) {
                const h = parseInt(clkMatch[1]);
                const m = parseInt(clkMatch[2]);
                const s = parseInt(clkMatch[3]);
                const newRemaining = h * 3600 + m * 60 + s;
                
                // Time taken = Previous Clock - New Clock + Increment
                timeTaken = currentClock[isWhite ? 'white' : 'black'] - newRemaining + increment;
                currentClock[isWhite ? 'white' : 'black'] = newRemaining;
            }
        }

        pos.play(move);
        const newFen = pos.fen();
        const dests = chessgroundDests(pos);

        timeline.push({
            ply,
            uci,
            san,
            fen: newFen.split(' ')[0],
            dests: Object.fromEntries(dests),
            clock: { white: currentClock.white, black: currentClock.black },
            timeTaken: Math.max(0, timeTaken) // Prevent negative timers
        });

        currentNode = currentNode.next;
    }

    return timeline;
}
