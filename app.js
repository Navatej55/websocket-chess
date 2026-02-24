const express = require('express')
const socket = require('socket.io')
const http = require('http')
const {Chess} = require('chess.js')
const path = require('path')

const app = express()

const server = http.createServer(app);
const io = socket(server)

const chess = new Chess();
let players={}
let currentPlayer = "w"


app.set('view engine', 'ejs')
app.use(express.static(path.join(__dirname,'public')))


app.get('/', function(req,res){
    res.render('index', {title: "Chess Game"})
})

io.on("connection",function(uniquesocket){
    console.log('io connected')

    if(!players.white){
        players.white = uniquesocket.id;
        uniquesocket.emit('playerRole', 'w')
    }
    else if(!players.black){
        players.black = uniquesocket.id;
        uniquesocket.emit('playerRole', 'b')
    }
    else{
        uniquesocket.emit('spectatorRole')
    }

    uniquesocket.on('disconnect', () => {
        let reset = false
    
        if (uniquesocket.id === players.white) {
            delete players.white
            reset = true
        }
    
        if (uniquesocket.id === players.black) {
            delete players.black
            reset = true
        }
    
        if (reset) {
            chess.reset()
            io.emit('boardState', chess.fen())
        }
    })
    
    uniquesocket.on('move', (move)=>{
        try{
            if(chess.turn() === 'w' && uniquesocket.id !== players.white) return
            if(chess.turn() === 'b' && uniquesocket.id !== players.black) return

            const result = chess.move(move)
            if(result){
                currentPlayer = chess.turn()
                io.emit('boardState', chess.fen())
            }else{
                console.log("Invalid move: ", move)
                uniquesocket.emit("invalidMove :", move);
            }
        }
        catch(err){
            console.log(err)
            uniquesocket.emit("Invalid move : ", move)
        }
    })
})

server.listen(3000, function(){
    console.log("Server running on port 3000🚀");
})