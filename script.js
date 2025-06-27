document.addEventListener('DOMContentLoaded', function () {
    const modes = ['pvp', 'pvm']// player vs player, player vs machine
    let playingMode = modes[1] // default to player vs machine
    
    const x = 'x' // player
    const o = 'o' // computer
    
    var board = ['', '', '', '', '', '', '', '', '']

    function startGame(mode) {
        setPlayingMode(mode)
        createGameLogic()
        const welcomePage = document.querySelector('.welcome')
        if ( welcomePage) {
            welcomePage.style.display = 'none'
        }
        const board = document.querySelector('.board')
        if ( board ) {
            board.style.display = 'grid'
        }
    }
    const startButtons = document.querySelectorAll('.start')
    console.log('start buttons', startButtons);
    if (startButtons) {
        startButtons.forEach(btn =>{
            btn.addEventListener('click', function (){
                startGame(btn.getAttribute('data-mode'))
                // const welcomePage = document.querySelector('.welcome')
                // if (welcomePage) {
                    
                // }
            })
        })
    }
    function createGameLogic() {
        addRestartEvent()
        let turn = x
        function switchTurn() {
            const board = document.querySelector('.board')
            board.classList.remove(turn)
            if (turn === x) {
                turn = o
            } else {
                turn = x
            }
            board.classList.add(turn)
        }
        //     ['','',''],
        //     ['','',''],
        //     ['','','']
        // ]
        let numberOfUsedCells = 0
        const cells = document.querySelectorAll('.cell')
        console.log('cells ',cells);
        
        if (cells) {            
            // if we are in player vs machine mode
            if (playingMode === modes[1]) {
                cells.forEach(cell => {
                    cell.addEventListener('click', function () {
                        if (turn === o) return
                        if (cell.classList.contains(x) || cell.classList.contains(o)) return
                        cell.classList.add(turn)
                        const cellIndex = cell.getAttribute('data-cell')
                        board[cellIndex - 1] = turn
                        numberOfUsedCells++
                        if (checkWinner(board)) {
                            showWinner(checkWinner(board))
                            clearBoard()
                        }
                        switchTurn()

                        const bestMove = getBestMove(board)
                        console.log('best move', bestMove);
                        board[bestMove] = o
                        numberOfUsedCells++
                        renderBoard(board)
                        if (checkWinner(board)) {
                            showWinner(checkWinner(board))
                            clearBoard()
                        }
                        switchTurn()

                    })
                })
            }
            // if we are in player vs player mode
            if (playingMode === modes[0]) {                
                cells.forEach(cell => {
                    cell.addEventListener('click', function () {
                        if (cell.classList.contains(x) || cell.classList.contains(o)) return
                        const cellIndex = cell.getAttribute('data-cell')
                        cell.classList.add(turn)
                        board[cellIndex - 1] = turn
                        numberOfUsedCells++
                        if (checkWinner(board)) {
                            showWinner(checkWinner(board))
                            clearBoard()
                        }
                        switchTurn()
                    })
                })
            }

        }
        function getBestMove(board) {
            let bestScore = -Infinity
            let bestMove = -1; //this is the index of the best move
            for (let i = 0; i < board.length; i++) {
                if (board[i] !== '') continue
                board[i] = o
                const score = minimax(board, 0, false)
                console.log('the score is ', score, ' and the move is ', i);
                board[i] = ''
                if (score > bestScore) {
                    bestScore = score
                    bestMove = i
                }
            }
            return bestMove
        }
        let scores = {
            'x': -1,
            'o': 1,
            'draw': 0,
        }
        function minimax(board, depth, isMax) {
            let winner = checkWinner(board)
            if (winner !== null) {
                if (winner === 'draw') return scores[winner]
                if (winner === 'x') return scores[winner] - depth
                if (winner === 'o') return scores[winner] + depth
            }
            if (isMax) {
                let bestScore = -Infinity
                for (let i = 0; i < board.length; i++) {
                    if (board[i] === '') {
                        board[i] = o
                        numberOfUsedCells++
                        let score = minimax(board, depth + 1, false)
                        board[i] = ''
                        numberOfUsedCells--
                        bestScore = Math.max(score, bestScore)
                    }
                }
                // console.log('maxing ',bestScore);
                return bestScore

            } else {
                let bestScore = Infinity
                for (let i = 0; i < board.length; i++) {
                    if (board[i] === '') {
                        board[i] = x
                        numberOfUsedCells++
                        let score = minimax(board, depth + 1, true)
                        board[i] = ''
                        numberOfUsedCells--
                        bestScore = Math.min(score, bestScore)
                    }
                }
                // console.log('min ',bestScore);

                return bestScore
            }
        }
        function checkWinner(board) {
            const lines = [
                [0, 1, 2],
                [3, 4, 5],
                [6, 7, 8],
                [0, 3, 6],
                [1, 4, 7],
                [2, 5, 8],
                [0, 4, 8],
                [2, 4, 6],
            ];

            // Check for winning lines
            for (let i = 0; i < lines.length; i++) {
                const [a, b, c] = lines[i]
                if (board[a] && board[a] === board[b] && board[b] === board[c]) {
                    return board[a]
                }
            }

            // Check for draw by counting filled cells directly from the board
            const filledCells = board.filter(cell => cell !== '').length
            if (filledCells >= 9) return 'draw'

            return null
        }
        function renderBoard(board) {
            const cells = document.querySelectorAll('.cell')
            if (!cells) return
            cells.forEach(cell => {
                const cellIndex = cell.getAttribute('data-cell')
                cell.classList.remove(o)
                cell.classList.remove(x)
                if (board[cellIndex - 1] === x) {
                    cell.classList.add(x)
                } else if (board[cellIndex - 1] === o) {
                    cell.classList.add(o)
                }
            })
        }
        function clearBoard() {
            board = ['', '', '', '', '', '', '', '', '']
            numberOfUsedCells = 0
            renderBoard(board)
        }
        function addRestartEvent() {
            const restartButton = document.querySelector('#restart-button')
            if (!restartButton) return
            restartButton.addEventListener('click', function () {
                clearBoard()
                hideWinner()
            })
        }
        function showWinner(winner) {
            const winningMessage = document.querySelector('.winning-message')
            if (!winningMessage) return
            winningMessage.classList.add('show')
            winningMessage.querySelector('#winning-text').innerHTML = [x, o].includes(winner) ? `${winner} wins` : 'Draw'
        }
        function hideWinner() {
            const winningMessage = document.querySelector('.winning-message')
            if (!winningMessage) return
            winningMessage.classList.remove('show')
        }
    }

    function setPlayingMode(mode) {
        if (!modes.includes(mode)) return
        playingMode = mode
    }

})
