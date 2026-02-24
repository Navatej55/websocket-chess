const socket = io()

const chess = new Chess()
const boardElement = document.querySelector('.chess-board')

let draggedPiece = null;
let sourceSquare = null;
let playerRole = null;

const renderBoard = () =>{
    const board = chess.board();
    boardElement.innerHTML = ""
    board.forEach((row,rowindex) => {
        row.forEach((square, squareindex)=>{
            const squareElement = document.createElement("div")
            squareElement.classList.add('square', 
                (rowindex + squareindex)%2 === 0 ? "light" : "dark"
            )
            squareElement.dataset.row = rowindex;
            squareElement.dataset.col = squareindex;
            
            if(square){
                const pieceElement = document.createElement('div')
                pieceElement.classList.add('piece',
                    square.color === "w" ? "white" : "black"
                )
                pieceElement.innerText = getPieceUnicode(square);
                pieceElement.draggable = playerRole === square.color;
    
                pieceElement.addEventListener('dragstart',(event) =>{
                    if(pieceElement.draggable){
                        draggedPiece = pieceElement;
                        sourceSquare = {row: rowindex, column: squareindex}
                        event.dataTransfer.setData('text/plain', "")
                    }
                })

                pieceElement.addEventListener('dragend',(e)=>{
                    draggedPiece= null
                    sourceSquare = null
                })

                squareElement.append(pieceElement)
            };

            squareElement.addEventListener('dragover', function(e){
                e.preventDefault();
            })

            squareElement.addEventListener('drop',function(e){
                e.preventDefault()
                if(draggedPiece){
                    const targetSource = {
                        row: parseInt(squareElement.dataset.row),
                        column: parseInt(squareElement.dataset.col)
                    }
                    handleMove(sourceSquare, targetSource)
                }
            })
            boardElement.append(squareElement)
        })
    });
    if(playerRole === 'b'){
        boardElement.classList.add('flipped')
    }
    else{
        boardElement.classList.remove('flipped')
    }
}

const handleMove = (sourceSquare, targetSource) => {
    const from = `${String.fromCharCode(97 + sourceSquare.column)}${8 - sourceSquare.row}`
    const to = `${String.fromCharCode(97 + targetSource.column)}${8 - targetSource.row}`

    let promotion = "q"
    const piece = chess.get(from)

    if (
        piece?.type === 'p' &&
        (targetSource.row === 0 || targetSource.row === 7)
    ) {
        promotion = prompt("Promote to (q, r, b, n)?", "q") || "q"
    }

    const move = { from, to, promotion }
    socket.emit('move', move)
}


const getPieceUnicode = (piece) => {
    if (!piece) return ""

    const unicodePieces = {
        w: {
            k: "♔",
            q: "♕",
            r: "♖",
            b: "♗",
            n: "♘",
            p: "♙"
        },
        b: {
            k: "♚",
            q: "♛",
            r: "♜",
            b: "♝",
            n: "♞",
            p: "♟"
        }
    }

    return unicodePieces[piece.color]?.[piece.type] || ""
}

socket.on("playerRole", function(role){
    playerRole = role
    renderBoard()
})

socket.on("spectatorRole", function(){
    playerRole = null;
    renderBoard()
})

socket.on("boardState", function(fen){
    chess.load(fen)
    renderBoard()
})

// socket.on("move", function(move){
//     chess.move(move)
//     renderBoard()
// })

renderBoard()