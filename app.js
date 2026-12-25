const block_height=30;
const block_width=30;
const board= document.querySelector('.board');
const rows= Math.floor(board.clientHeight/block_height);
const cols= Math.floor(board.clientWidth/block_width);
let snake_position=[];
let current_direction=' '; //Default Starting direction
let rightId,leftId,upId,downId;
let food_position;
let ateFood=false;
const startBtn= document.querySelector('.start');
const endBtn= document.querySelector('.end');
let highScore= document.querySelector('.r1');
let currentScore= document.querySelector('.r2');
let time= document.querySelector('.r3');
let hs=0,cs=0,min=0,sec=0;
highScore.append("0");
currentScore.append("0");
time.append("0:0");
let isRunning=false;
let timeId;
let foodNo;
let ACPno;

function createBlocks(rows,cols,board){
    for(let i=0; i<rows; i++){
        for(let j=0; j<cols; j++){
            const newBlock= document.createElement('div');   
            newBlock.className="block";
            let blockId= 'block-' + i + '-' + j;
            // blockId=blockId.toString();
            newBlock.id= blockId;                 
            board.append(newBlock); 
        }
    }
}

const createSnake=(rows,cols)=>{
    const i= Math.floor(rows/2);
    const j= Math.floor(cols/2);
    snake_position.push([i,j]);
    snake_position.push([i,j-1]);
    snake_position.push([i,j-2]);
    const head= document.querySelector(`#block-${snake_position[0][0]}-${snake_position[0][1]}`);
    const mid= document.querySelector(`#block-${snake_position[1][0]}-${snake_position[1][1]}`);
    const tail= document.querySelector(`#block-${snake_position[2][0]}-${snake_position[2][1]}`);
    head.classList.add('snake');
    mid.classList.add('snake');
    tail.classList.add('snake');
    isRunning=false;
}

function createFood(snake_position,rows,cols){ //Needs restriction so that it does not pop inside the snake
    let i,j;
    do{
        i= Math.floor((Math.random()*100)%rows);
        j= Math.floor((Math.random()*100)%cols);
    } while(!isValid(i,j));
    const myBlock= document.querySelector(`#block-${i}-${j}`);
    foodNo= Math.floor(Math.random() * 6) + 1;
    ACPno= Math.floor(Math.random() * 5) + 1;
    myBlock.classList.add(`food${foodNo}`);
    let food_position=[i,j];
    ateFood=false;
    let audio= document.querySelector(`.aud${foodNo}`);
    let ACPaudio= document.querySelector(`.ACP${ACPno}`);
    audio.play();
    ACPaudio.play();
    return food_position;
}

function clearSnake(snake_position){
    snake_position.forEach((pos)=>{
        let snakeBlock= document.querySelector(`#block-${pos[0]}-${pos[1]}`);
        snakeBlock.classList.remove('snake');
        snakeBlock.classList.add('block');
    });
    snake_position.splice(0,snake_position.length);
    current_direction='right';
    isRunning=false;
    cs=0;
    sec=min=0;
    currentScore.textContent="Score: 0";
    time.textContent="Time: 0:0";
}

function isValid(a,b){
    let idx;
    for(idx=0; idx<snake_position.length; idx++)
        if(snake_position[idx][0]==a && snake_position[idx][1]==b) return false;
    return true;
}

function updateScore(){
    cs++;
    currentScore.textContent=`Score: ${cs}`;
    if(cs>hs){
        hs=cs;
        highScore.textContent= `High Score: ${hs}`;
    }
}

function updateTime(){
    sec++;
    if(sec>=60) sec=0, min++;
    time.textContent=`Time: ${min}:${sec}`;
}

function shiftRight(snake_position,rows,cols){
    newHeadPosition= [snake_position[0][0],snake_position[0][1]+1];
    //Checking Wall Hit condition
    if(newHeadPosition[1]>=cols){
        clearSnake(snake_position);
        clearInterval(rightId);
        clearInterval(timeId);
        alert("Game Over, Idiot!");
        let foodBlock= document.querySelector(`#block-${food_position[0]}-${food_position[1]}`);
            foodBlock.classList.remove(`food${foodNo}`);
            foodBlock.classList.add('block');
            ateFood= true;
        return;
    }
    //Checking body hit condition
    let i;
    for(i=0; i<snake_position.length; i++){
        if(newHeadPosition[0]==snake_position[i][0] && newHeadPosition[1]==snake_position[i][1]){
            clearInterval(timeId);
            alert("Game Over, Idiot!");
            clearSnake(snake_position);
            let foodBlock= document.querySelector(`#block-${food_position[0]}-${food_position[1]}`);
            foodBlock.classList.remove(`food${foodNo}`);
            foodBlock.classList.add('block');
            ateFood= true;
            clearInterval(rightId);
            return;
        }
    }
    const tailBlock= document.querySelector(`#block-${snake_position[i-1][0]}-${snake_position[i-1][1]}`);
    const newHeadBlock= document.querySelector(`#block-${newHeadPosition[0]}-${newHeadPosition[1]}`)
    newHeadBlock.classList.add('snake');
    if(newHeadPosition[0]!=food_position[0] || newHeadPosition[1]!=food_position[1]){
        tailBlock.classList.remove('snake');
        tailBlock.classList.add('block');
        snake_position.splice(i-1,1);
    }
    else{
        let foodBlock= document.querySelector(`#block-${food_position[0]}-${food_position[1]}`);
        foodBlock.classList.remove(`food${foodNo}`);
        foodBlock.classList.add('block');
        ateFood= true;
    }
    snake_position.unshift(newHeadPosition);
    if(ateFood) {
        food_position=createFood(snake_position,rows,cols);
        updateScore();
    }

    current_direction='right';
}
function shiftUp(snake_position,rows,cols){
    newHeadPosition= [snake_position[0][0]-1,snake_position[0][1]];
    //Checking Wall Hit condition
    if(newHeadPosition[0]<0){
        clearSnake(snake_position);
        clearInterval(upId);
        clearInterval(timeId);
        alert("Game Over, Idiot!");
        let foodBlock= document.querySelector(`#block-${food_position[0]}-${food_position[1]}`);
            foodBlock.classList.remove(`food${foodNo}`);
            foodBlock.classList.add('block');
            ateFood= true;
        return;
    }
    let i;
    for(i=0; i<snake_position.length; i++){
        if(newHeadPosition[0]==snake_position[i][0] && newHeadPosition[1]==snake_position[i][1]){
            clearSnake(snake_position);
            clearInterval(upId);
            clearInterval(timeId);
            alert("Game Over, Idiot!");
            let foodBlock= document.querySelector(`#block-${food_position[0]}-${food_position[1]}`);
            foodBlock.classList.remove(`food${foodNo}`);
            foodBlock.classList.add('block');
            ateFood= true;
            return;
        }
    }
    const tailBlock= document.querySelector(`#block-${snake_position[i-1][0]}-${snake_position[i-1][1]}`);
    const newHeadBlock= document.querySelector(`#block-${newHeadPosition[0]}-${newHeadPosition[1]}`)
    newHeadBlock.classList.add('snake');
    if(newHeadPosition[0]!=food_position[0] || newHeadPosition[1]!=food_position[1]){
        tailBlock.classList.remove('snake');
        tailBlock.classList.add('block');
        snake_position.splice(i-1,1);
    }
    else{
        let foodBlock= document.querySelector(`#block-${food_position[0]}-${food_position[1]}`);
        foodBlock.classList.remove(`food${foodNo}`);
        foodBlock.classList.add('block');
        ateFood= true;
    }
    snake_position.unshift(newHeadPosition);
    if(ateFood){
        food_position=createFood(snake_position,rows,cols);
        updateScore();
    }
    current_direction='up';
}
function shiftLeft(snake_position,rows,cols){
    newHeadPosition= [snake_position[0][0],snake_position[0][1]-1];
    if(newHeadPosition[1]<0){
        clearSnake(snake_position);
        clearInterval(leftId);
        clearInterval(timeId);
        alert("Game Over, Idiot!");
        let foodBlock= document.querySelector(`#block-${food_position[0]}-${food_position[1]}`);
            foodBlock.classList.remove(`food${foodNo}`);
            foodBlock.classList.add('block');
            ateFood= true;
        return;
    }
    let i;
    for(i=0; i<snake_position.length; i++){
        if(newHeadPosition[0]==snake_position[i][0] && newHeadPosition[1]==snake_position[i][1]){
            clearSnake(snake_position);
            clearInterval(leftId);
            clearInterval(timeId);
            alert("Game Over, Idiot!");
            let foodBlock= document.querySelector(`#block-${food_position[0]}-${food_position[1]}`);
            foodBlock.classList.remove(`food${foodNo}`);
            foodBlock.classList.add('block');
            ateFood= true;
            return;
        }
    }
    const tailBlock= document.querySelector(`#block-${snake_position[i-1][0]}-${snake_position[i-1][1]}`);
    const newHeadBlock= document.querySelector(`#block-${newHeadPosition[0]}-${newHeadPosition[1]}`)
    newHeadBlock.classList.add('snake');
    if(newHeadPosition[0]!=food_position[0] || newHeadPosition[1]!=food_position[1]){
        tailBlock.classList.remove('snake');
        tailBlock.classList.add('block');
        snake_position.splice(i-1,1);
    }
    else{
        let foodBlock= document.querySelector(`#block-${food_position[0]}-${food_position[1]}`);
        foodBlock.classList.remove(`food${foodNo}`);
        foodBlock.classList.add('block');
        ateFood= true;
    }
    snake_position.unshift(newHeadPosition);
    if(ateFood) {
        food_position=createFood(snake_position,rows,cols);
        updateScore();
    }
    current_direction='left';
}
function shiftDown(snake_position,rows,cols){
    newHeadPosition= [snake_position[0][0]+1,snake_position[0][1]];
    if(newHeadPosition[0]>=rows){
        clearSnake(snake_position);
        clearInterval(downId);
        clearInterval(timeId);
        alert("Game Over, Idiot!");
        let foodBlock= document.querySelector(`#block-${food_position[0]}-${food_position[1]}`);
            foodBlock.classList.remove(`food${foodNo}`);
            foodBlock.classList.add('block');
            ateFood= true;
        return;
    }
    let i;
    for(i=0; i<snake_position.length; i++){
        if(newHeadPosition[0]==snake_position[i][0] && newHeadPosition[1]==snake_position[i][1]){
            clearSnake(snake_position);
            clearInterval(downId);
            clearInterval(timeId);
            alert("Game Over, Idiot!");
            let foodBlock= document.querySelector(`#block-${food_position[0]}-${food_position[1]}`);
            foodBlock.classList.remove(`food${foodNo}`);
            foodBlock.classList.add('block');
            ateFood= true;
            return;
        }
    }
    const tailBlock= document.querySelector(`#block-${snake_position[i-1][0]}-${snake_position[i-1][1]}`);
    const newHeadBlock= document.querySelector(`#block-${newHeadPosition[0]}-${newHeadPosition[1]}`)
    newHeadBlock.classList.add('snake');
    if(newHeadPosition[0]!=food_position[0] || newHeadPosition[1]!=food_position[1]){
        tailBlock.classList.remove('snake');
        tailBlock.classList.add('block');
        snake_position.splice(i-1,1);
    }
    else{
        let foodBlock= document.querySelector(`#block-${food_position[0]}-${food_position[1]}`);
        foodBlock.classList.remove(`food${foodNo}`);
        foodBlock.classList.add('block');
        ateFood= true;
    }
    snake_position.unshift(newHeadPosition);
    if(ateFood) {
        food_position=createFood(snake_position,rows,cols);
        updateScore();
    }
    current_direction='down';
}

createBlocks(rows,cols,board);
// food_position=createFood(snake_position,rows,cols);
// createSnake(rows,cols); 

document.addEventListener("keydown",(ev)=>{
    keyName= ev.key;
    if(keyName=='ArrowRight'){
        if(current_direction=='up' || current_direction=='down'){
            isRunning=true;
            shiftRight(snake_position,rows,cols);
            rightId= setInterval(()=>{shiftRight(snake_position,rows,cols)},300);
            clearInterval(upId);
            clearInterval(leftId);
            clearInterval(downId);
        }
    }
    else if(keyName=='ArrowUp'){
        if(current_direction=='right' || current_direction=='left'){
            isRunning=true;
            shiftUp(snake_position,rows,cols);
            upId= setInterval(()=>{shiftUp(snake_position,rows,cols)},300);
            clearInterval(rightId);
            clearInterval(leftId);
            clearInterval(downId);
        }
    }
    else if(keyName=='ArrowLeft'){
        if(current_direction=='up' || current_direction=='down'){
            isRunning=true;
            shiftLeft(snake_position,rows,cols);
            leftId= setInterval(()=>{shiftLeft(snake_position,rows,cols)},300);
            clearInterval(upId);
            clearInterval(rightId);
            clearInterval(downId);
        }
    }
    else if(keyName=='ArrowDown'){
        if(current_direction=='right' || current_direction=='left'){
            isRunning=true;
            shiftDown(snake_position,rows,cols);
            downId= setInterval(()=>{shiftDown(snake_position,rows,cols)},300);
            clearInterval(rightId);
            clearInterval(leftId);
            clearInterval(upId);
        }
    }
});

startBtn.addEventListener("click",(ev)=>{
    timeId= setInterval(updateTime,1000);
    food_position=createFood(snake_position,rows,cols);
    if(snake_position.length==0){
        createSnake(rows,cols);
        if(ateFood) food_position=createFood(snake_position,rows,cols);
    }
    if(!isRunning){
        isRunning=true;
        shiftRight(snake_position,rows,cols);
        rightId= setInterval(()=>{shiftRight(snake_position,rows,cols)},500);
        clearInterval(upId);
        clearInterval(leftId);
        clearInterval(downId);
    }
});

endBtn.addEventListener("click",(ev)=>{
    clearInterval(timeId);
    clearInterval(timeId);
    clearInterval(rightId);
    clearInterval(leftId);
    clearInterval(upId);
    clearInterval(downId);
    clearSnake(snake_position);
    let foodBlock= document.querySelector(`#block-${food_position[0]}-${food_position[1]}`);
    foodBlock.classList.remove(`food${foodNo}`);
    foodBlock.classList.add('block');
    ateFood= true;
});

// const bgAudio = document.querySelector('#bg-audio');

// startBtn.addEventListener('click', () => {
//     bgAudio?.play().catch((err) => {
//         console.warn('Audio playback blocked or failed:', err);
//     });
// });
