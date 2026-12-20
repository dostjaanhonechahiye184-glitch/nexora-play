
const games=[
['tic','⭕','Tic Tac Toe','Two-player classic','Puzzle'],
['2048','🔢','2048','Join the numbers','Puzzle'],
['snake','🐍','Snake','Eat and grow','Arcade'],
['flap','🐤','Sky Hopper','Tap to stay airborne','Arcade'],
['memory','🧠','Memory Match','Find matching pairs','Puzzle'],
['rps','✊','Rock Paper Scissors','Beat the computer','Casual'],
['guess','🎯','Number Guess','Find the secret number','Casual'],
['mole','🔨','Whack-a-Mole','Test your reflexes','Arcade']
];

let lang='en',timer=null;
const $=s=>document.querySelector(s);
const grid=$('#gameGrid');

function renderCards(){
grid.innerHTML=games.map(g=>`
<button class="game-card" data-id="${g[0]}">
<span class="game-icon">${g[1]}</span>
<strong>${g[2]}</strong>
<small>${g[3]}</small>
</button>`).join('');

grid.querySelectorAll('button').forEach(b=>{
b.onclick=()=>launch(b.dataset.id);
});
}

function setLanguage(){
document.documentElement.lang=lang;
$('#langBtn').textContent=lang==='en'?'हिन्दी':'English';
document.querySelectorAll('[data-en]').forEach(el=>{
el.textContent=el.dataset[lang];
});
}

$('#langBtn').onclick=()=>{
lang=lang==='en'?'hi':'en';
setLanguage();
};

$('#year').textContent=new Date().getFullYear();

$('#closeGame').onclick=()=>{
clearInterval(timer);
$('#playArea').hidden=true;
$('#gameMount').innerHTML='';
};

function launch(id){
clearInterval(timer);

const g=games.find(x=>x[0]===id);
$('#gameTitle').textContent=g[2];
$('#gameCategory').textContent=g[4];
$('#playArea').hidden=false;
$('#gameMount').innerHTML='';

const m=$('#gameMount');

const btn=(t,fn)=>{
let b=document.createElement('button');
b.textContent=t;
b.onclick=fn;
m.append(b);
return b;
};

const msg=t=>{
let p=m.querySelector('.status')||m.appendChild(document.createElement('p'));
p.className='status';
p.textContent=t;
};

if(id==='tic'){
let a=Array(9).fill(''),turn='X';

m.innerHTML='<p class="muted">Two players · take turns</p><div class="board" style="grid-template-columns:repeat(3,1fr)"></div><p class="status">X goes first</p>';

let board=m.querySelector('.board');

function winner(){
for(let [x,y,z] of [
[0,1,2],[3,4,5],[6,7,8],
[0,3,6],[1,4,7],[2,5,8],
[0,4,8],[2,4,6]
]){
if(a[x]&&a[x]===a[y]&&a[y]===a[z])
return a[x]+' wins!';
}
return '';
}

function draw(){
board.innerHTML='';
a.forEach((v,i)=>{
let b=document.createElement('button');
b.className='cell';
b.textContent=v;
b.onclick=()=>{
if(v||winner())return;
a[i]=turn;
turn=turn==='X'?'O':'X';
draw();
msg(winner()||(!a.includes('')?'Draw game':turn+' turn'));
};
board.append(b);
});
}

draw();
btn('Restart',()=>launch('tic'));
}

if(id==='2048'){
let a=Array(16).fill(0);

function add(){
let e=a.map((v,i)=>v?null:i).filter(v=>v!==null);
if(e.length)a[e[Math.random()*e.length|0]]=Math.random()<.9?2:4;
}

function draw(){
m.innerHTML='<p class="muted">Use arrow keys or buttons</p><div class="board" style="grid-template-columns:repeat(4,1fr)"></div><p class="status">Score: '+a.reduce((s,v)=>s+v,0)+'</p>';

let b=m.querySelector('.board');

a.forEach(v=>{
let x=document.createElement('div');
x.className='cell';
x.textContent=v||'';
x.style.display='grid';
x.style.placeItems='center';
x.style.background=v?'#3a4770':'#182441';
b.append(x);
});

['←','↑','↓','→'].forEach(d=>btn(d,()=>move(d)));
}

function move(d){
let lines=[];

for(let n=0;n<4;n++){
let ix=d==='←'?[0,1,2,3].map(c=>n*4+c):
d==='→'?[3,2,1,0].map(c=>n*4+c):
d==='↑'?[0,1,2,3].map(r=>r*4+n):
[3,2,1,0].map(r=>r*4+n);

lines.push(ix);
}

lines.forEach(ix=>{
let v=ix.map(i=>a[i]).filter(Boolean),out=[];

for(let j=0;j<v.length;j++){
if(v[j]===v[j+1]){
out.push(v[j]*2);
j++;
}else out.push(v[j]);
}

ix.forEach((i,k)=>a[i]=out[k]||0);
});

add();
draw();
}

add();
add();
draw();
}

if(id==='snake'){
let pos=42,dir=1,food=27,score=0;

m.innerHTML='<p class="status">Score: 0</p><div id="snakeboard" class="board" style="grid-template-columns:repeat(10,1fr);max-width:300px"></div>';

let board=m.querySelector('#snakeboard');

function draw(){
board.innerHTML='';
for(let i=0;i<100;i++){
let c=document.createElement('div');
c.style.aspectRatio='1';
c.style.borderRadius='3px';
c.style.background=i===pos?'#55d6e8':i===food?'#ff8c70':'#1a2540';
board.append(c);
}
}

function step(){
let old=pos;
pos+=dir;

if(pos<0||pos>99||
((dir===1||dir===-1)&&Math.floor(pos/10)!==Math.floor(old/10))){
clearInterval(timer);
msg('Game over · Score '+score);
return;
}

if(pos===food){
score++;
food=Math.random()*100|0;
m.querySelector('.status').textContent='Score: '+score;
}

draw();
}

document.onkeydown=e=>{
if(e.key==='ArrowUp')dir=-10;
if(e.key==='ArrowDown')dir=10;
if(e.key==='ArrowLeft')dir=-1;
if(e.key==='ArrowRight')dir=1;
};

['↑','←','↓','→'].forEach((d,i)=>{
btn(d,()=>dir=[-10,-1,10,1][i]);
});

timer=setInterval(step,230);
draw();
}

if(id==='flap'){
let y=0,velocity=0,ob=280,alive=true;

m.innerHTML='<p class="status">Tap / Space to fly. Avoid the pipe!</p><div id="sky" style="height:230px;position:relative;overflow:hidden;background:linear-gradient(#192b53,#315b75);border-radius:12px"><span id="bird" style="position:absolute;left:25%;top:80px;font-size:28px">🐤</span><span id="pipe" style="position:absolute;right:0;top:0;height:130px;width:35px;background:#62c66c"></span></div>';

let sky=m.querySelector('#sky');
let bird=m.querySelector('#bird');
let pipe=m.querySelector('#pipe');

function fly(){velocity=-4;}
sky.onclick=fly;
document.onkeydown=e=>{
if(e.code==='Space')fly();
};

timer=setInterval(()=>{
if(!alive)return;

velocity+=.35;
y+=velocity;
ob-=3;

if(ob< -40)ob=300;

bird.style.top=(80+y)+'px';
pipe.style.right=(300-ob)+'px';

if(y>130||y< -70){
alive=false;
clearInterval(timer);
msg('Game over · Tap Close and retry');
}
},30);
}

if(id==='memory'){
let vals=['🍎','🚀','🎮','⭐','🍀','⚽','🍎','🚀','🎮','⭐','🍀','⚽'].sort(()=>Math.random()-.5);
let open=[],done=[];

m.innerHTML='<p class="muted">Find all matching pairs</p><div class="board" style="grid-template-columns:repeat(4,1fr)"></div><p class="status">Matches: 0 / 6</p>';

let board=m.querySelector('.board');

function draw(){
board.innerHTML='';

vals.forEach((v,i)=>{
let b=document.createElement('button');
b.className='cell';
b.textContent=done.includes(i)||open.includes(i)?v:'?';

b.onclick=()=>{
if(open.length===2||done.includes(i)||open.includes(i))return;

open.push(i);
draw();

if(open.length===2){
if(vals[open[0]]===vals[open[1]]){
done.push(...open);
open=[];
m.querySelector('.status').textContent='Matches: '+done.length/2+' / 6';
}else{
setTimeout(()=>{
open=[];
draw();
},700);
}
}
};

board.append(b);
});
}

draw();
}

if(id==='rps'){
m.innerHTML='<p class="muted">Choose your move</p>';

['✊ Rock','✋ Paper','✌️ Scissors'].forEach((v,i)=>{
btn(v,()=>{
let c=Math.random()*3|0;
let res=i===c?'Draw':
(i-c+3)%3===1?'You win!':'Computer wins!';

msg('You: '+v+' · Computer: '+['Rock','Paper','Scissors'][c]+' · '+res);
});
});
}

if(id==='guess'){
let n=Math.floor(Math.random()*100)+1;
let tries=7;

m.innerHTML='<p class="muted">Guess a number from 1 to 100</p><input id="guessInput" type="number" min="1" max="100" placeholder="Your guess"><p class="status">You have 7 tries.</p>';

btn('Check',()=>{
let v=Number(m.querySelector('input').value);

if(!v||v<1||v>100)
return msg('Enter a number between 1 and 100');

tries--;

msg(v===n?'Correct! You win!':
tries===0?'Out of tries. Number was '+n:
v<n?'Too low. Tries left: '+tries:
'Too high. Tries left: '+tries);
});
}

if(id==='mole'){
let score=0,active=-1,secs=20;

m.innerHTML='<p class="status">Score: 0 · Time: 20</p><div class="board" style="grid-template-columns:repeat(3,1fr)"></div>';

let board=m.querySelector('.board');

function draw(){
board.innerHTML='';

for(let i=0;i<9;i++){
let b=document.createElement('button');
b.className='cell';
b.textContent=i===active?'🐹':'·';

b.onclick=()=>{
if(i===active){
score++;
m.querySelector('.status').textContent='Score: '+score+' · Time: '+secs;
active=-1;
draw();
}
};

board.append(b);
}
}

draw();

timer=setInterval(()=>{
secs--;
active=Math.random()*9|0;

m.querySelector('.status').textContent='Score: '+score+' · Time: '+secs;
draw();

if(secs<=0){
clearInterval(timer);
active=-1;
draw();
msg('Time up! Final score: '+score);
}
},800);
}

$('#playArea').scrollIntoView({
behavior:'smooth',
block:'start'
});
}

renderCards();
setLanguage();
