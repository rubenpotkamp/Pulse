let audioCtx;
let playing = false;
let tempo = 120;
let subdivision = 1;
let beatsPerBar = 4;
let noteValue = 4;

let nextTime = 0;
let step = 0;

const lookahead = 25;
const scheduleAhead = 0.1;

/* DOM */
const bpmInput = document.getElementById("bpmInput");
const bpmSlider = document.getElementById("bpmSlider");
const lightsContainer = document.getElementById("lights");

const plusBtn = document.getElementById("plus");
const minusBtn = document.getElementById("minus");
const startBtn = document.getElementById("startBtn");
const tapBtn = document.getElementById("tapBtn");

/* TEMPO */
function clamp(v){ return Math.max(30, Math.min(240, v)); }

function setTempo(v){
  tempo = clamp(v);
  bpmInput.value = tempo;
  bpmSlider.value = tempo;
}

setTempo(120);

plusBtn.onclick = () => setTempo(tempo + 1);
minusBtn.onclick = () => setTempo(tempo - 1);

bpmInput.onchange = () => setTempo(parseInt(bpmInput.value) || 120);
bpmSlider.oninput = e => setTempo(parseInt(e.target.value));

/* TIME SIGNATURE */
document.getElementById("beatsPerBar").oninput = e => {
  beatsPerBar = parseInt(e.target.value) || 4;
  renderLights();
};

document.getElementById("noteValue").onchange = e => {
  noteValue = parseInt(e.target.value);
};

document.getElementById("subdiv").onchange = e => {
  subdivision = parseInt(e.target.value);
};

/* LIGHTS */
function renderLights(){
  lightsContainer.innerHTML = "";
  for(let i=0;i<beatsPerBar;i++){
    const div = document.createElement("div");
    div.className = "light";
    lightsContainer.appendChild(div);
  }
}
renderLights();

/* AUDIO */
function click(freq, time){
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.001, time);
  gain.gain.exponentialRampToValueAtTime(1, time + 0.001);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);

  osc.start(time);
  osc.stop(time + 0.05);
}

/* SCHEDULER */
function nextNote(){
  const beatDur = (60/tempo)*(4/noteValue);
  const stepDur = beatDur/subdivision;
  nextTime += stepDur;
  step++;
}

function schedule(time){
  const beatIndex = Math.floor(step / subdivision) % beatsPerBar;
  const isMainBeat = step % subdivision === 0;

  const lights = document.querySelectorAll(".light");

  // Reset lights alleen op hoofdbeats (anders flikkeren ze te snel)
  if (isMainBeat) {
    lights.forEach(l => l.classList.remove("active","accent"));
  }

  // ACCENT (eerste tel)
  if (isMainBeat && beatIndex === 0) {
    click(1400, time);
    lights[beatIndex]?.classList.add("accent");
  }
  // Normale tel
  else if (isMainBeat) {
    click(900, time);
    lights[beatIndex]?.classList.add("active");
  }
  // Subdivision click
  else {
    click(600, time); // zachter klikje
  }
}

function scheduler(){
  while(nextTime < audioCtx.currentTime + scheduleAhead){
    schedule(nextTime);
    nextNote();
  }
  if(playing) setTimeout(scheduler, lookahead);
}

/* START */
startBtn.onclick = () => {
  if(!audioCtx) audioCtx = new AudioContext();

  playing = !playing;

  if(playing){
    step = 0;
    nextTime = audioCtx.currentTime + 0.05;
    scheduler();
    startBtn.textContent = "Stop";
  }else{
    startBtn.textContent = "Start";
  }
};

/* TAP */
let taps=[];
tapBtn.onclick=()=>{
  const now=performance.now();
  taps.push(now);
  if(taps.length>5) taps.shift();

  if(taps.length>=2){
    const diffs=taps.slice(1).map((t,i)=>t-taps[i]);
    const avg=diffs.reduce((a,b)=>a+b)/diffs.length;
    setTempo(Math.round(60000/avg));
  }
};