const $ = selector => document.querySelector(selector);
const root = document.documentElement;
const translated = [...document.querySelectorAll('[data-zh]')];
translated.forEach(el => el.dataset.en = el.innerHTML);
let zh = false;

function closeMenu() {
  $('#nav').classList.remove('open');
  $('#menu').setAttribute('aria-expanded','false');
}
$('#menu').onclick = () => {
  $('#menu').setAttribute('aria-expanded', $('#nav').classList.toggle('open'));
};
document.addEventListener('click', e => {if (!e.target.closest('#menu')) closeMenu()});
document.addEventListener('keydown', e => {if(e.key==='Escape') closeMenu()});
const sections = [...document.querySelectorAll('section')];
function highlight() {
  const atEnd = window.scrollY > 0 && window.scrollY + innerHeight >= root.scrollHeight - 2;
  const target = sections.find(s => '#' + s.id === location.hash && s.getBoundingClientRect().top >= 60);
  const current = (atEnd || root.scrollHeight <= innerHeight) ? (target || (atEnd ? sections.at(-1) : sections[0])) : sections.filter(s=>s.getBoundingClientRect().top <= 120).at(-1) || sections[0];
  document.querySelectorAll('nav a').forEach(a => {
    if(a.hash === '#' + current.id) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
}
window.addEventListener('hashchange', highlight);
window.addEventListener('scroll',highlight,{passive:true});

// Paint a still lakeside panorama at the current banner's aspect ratio.
function drawLandscape() {
  const canvas = $('.banner canvas');
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return;
  const density = Math.min(devicePixelRatio, 2);
  const night = root.classList.contains('dark');
  const key = [w,h,density,night].join('/');
  if (canvas.dataset.scene === key) return;
  canvas.dataset.scene = key;
  canvas.width = Math.round(w*density);
  canvas.height = Math.round(h*density);
  const c = canvas.getContext('2d');
  const H = 200, W = H*w/h, water = 139;
  c.scale(canvas.width/W,canvas.height/H);
  const compact = w <= 840;
  const sunX = W*(compact ? .22 : .565), sunY = compact ? 55 : 66;
  const towerX = W*(compact ? .854 : .807);
  const ink = night ? '#0c1c30' : '#344f58';
  let seed = 710;
  const random = () => (seed=seed*16807%2147483647)/2147483647;
  const gradient = (a,b,...colors) => {
    const g = c.createLinearGradient(0,a,0,b);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    return g;
  };
  function dot(x,y,r,color) {
    c.fillStyle=color;
    c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.fill();
  }
  function shape(points,color) {
    c.fillStyle=color;
    c.beginPath();
    points.forEach(([x,y])=>c.lineTo(x,y));
    c.closePath();c.fill();
  }
  function glow(x,y,r,color) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  const sky = night ? ['#10243e','#394969','#af8580'] : ['#cbdcde','#f5eade','#ffddb7'];
  c.fillStyle=gradient(0,water,...sky);c.fillRect(0,0,W,H);
  if(night) {
    for(let i=0;i<W*.13;i++) dot(random()*W,random()*92,random()*.85,'#fbfcff9c');
  }
  glow(sunX,sunY,compact?138:360,night?'#a1beed42':'#fff6d2ff');
  glow(sunX,sunY,60,night?'#e5f2ff44':'#ffa74d6b');
  dot(sunX,sunY,night?16:20,night?'#fffae5':'#fffbea');
  // Long, fine veils of mist across the sky.
  for(let i=0;i<W*.07;i++){
    const x=random()*W, y=random()*100+20, r=10+random()*150;
    c.fillStyle=night?'#cbd7ff08':'#ffffff20';
    c.beginPath();c.ellipse(x,y,r,random()*2.7,random()*.06-.03,0,2*Math.PI);c.fill();
  }
  // Interpolate the ridges with the same fine rock texture in both themes.
  function ridge(knots,roughness,top,base,bottom=water,trees=0) {
    const points=[];
    let k=1;
    for(let x=0;x<W+1;x++){
      const u=Math.min(1,x/W);
      while(knots[k][0]<u) k++;
      const [a,p]=knots[k-1], [b,q]=knots[k];
      let y=p+(q-p)*(u-a)/(b-a);
      for (let j=0;j<6;j++) {
        const phase=(x+knots[0][1]*57)/(1<<j);
        y+=roughness*Math.sin(phase+Math.cos(phase*.69))*(1.52**j)*.48;
      }
      points.push([x,Math.min(bottom,y)]);
      if(trees && y<bottom-1 && random()<.54) {
        const size=trees*(.2+random()**2);
        shape([[x-size*.28,y+2],[x,y-size],[x+size*.28,y+2]],top);
      }
    }
    shape([[0,bottom],...points,[W,bottom]],gradient(Math.min(...knots.map(v=>v[1])),bottom,top,base));
  }
  const far=night?['#3f4d69','#9b8793']:['#bbbfbd','#f9e6d1'];
  const mid=night?['#293e5e','#75748a']:['#90a7aa','#e4dbcd'];
  const near=night?['#152b47','#48546d']:['#60868c','#b4c7c2'];
  ridge([[0,62],[.09,47],[.14,74],[.25,53],[.34,94],[.41,72],[.49,103],[.57,110],[.64,85],[.7,103],[.79,55],[.84,71],[.92,34],[1,63]],1.75,...far);
  ridge([[0,32],[.06,62],[.14,83],[.25,72],[.32,102],[.39,86],[.52,122],[.61,112],[.69,90],[.75,106],[.82,80],[.91,91],[1,38]],1.4,...mid);
  ridge([[0,72],[.08,58],[.15,99],[.21,92],[.26,112],[.34,103],[.44,135],[.56,144],[.67,122],[.79,100],[.86,111],[.96,76],[1,73]],.97,...near,water,3.5);
  c.fillStyle=gradient(118,water,'#ffffff00',night?'#cfb6b533':'#ffefdb9c');
  c.fillRect(0,118,W,water-118);
  // Reflections and broken light on the lake.
  c.fillStyle=gradient(water,H,...(night?['#76829a','#293e59']:['#eee7d7','#99b6b8']));
  c.fillRect(0,water,W,H-water);
  function reflection(y,depth,alpha){
    c.save(); c.globalAlpha=alpha;
    const s=canvas.height/H;
    for(let i=0;i<depth;i++) {
      const shift=(random()-.5)*(1+i*.32);
      c.drawImage(canvas,0,(y-i-1)*s,canvas.width,s,shift,y+i,W,1.15);
    }
    c.restore();
  }
  reflection(water,H-water,.27);
  for(let i=0;i<W*.92;i++){
    const y=water+random()*60;
    c.fillStyle=random()>.5?'#fffbeb39':'#3b566021';
    c.fillRect(random()*W,y,random()*(6+(y-water)*.5),random()*.9);
  }
  for(let i=0;i<165;i++){
    const y=random()*60;
    c.fillStyle=night?'#e9effc88':'#ffedc5ce';
    c.fillRect(sunX+(random()+random()-1)*(34+y)-5,water+y,random()*21,random()*1.4);
  }
  // Pine groves and a seven-storey pagoda on the eastern shore.
  function pine(x,y,size,color){
    c.save();c.translate(x,y);c.scale(size/30,size/30);
    c.fillStyle=color;c.fillRect(-.6,-29,1.2,29);
    for(let i=0;i<21;i++){
      const dy=i*1.27-30;
      const radius=(i*.27+1.4)*(.55+random()*.55);
      shape([[0,dy-1],[radius,dy+random()*4],[0,dy+2],[-radius*(.5+random()),dy+random()*4]],color);
    }
    c.restore();
  }
  function pagoda(x,y){
    c.save();c.translate(x,y);
    c.fillStyle=ink;c.fillRect(-.75,-90,1.5,15);
    for(let i=0;i<4;i++)dot(0,-86+i*2.5,.85+i*.29,ink);
    for(let i=0;i<7;i++){
      const r=11-i*.75, y=-11*i;
      c.fillStyle=ink;c.fillRect(-r,y-10,r*2,12);
      for(let j=-2;j<=2;j++){
        c.fillStyle=night && (j+i)%3===0?'#ffcc81':night?'#455772':'#b8b7a7';
        c.fillRect(j*r*.36-1,y-6,1.9,4);
      }
      c.fillStyle=ink;c.fillRect(-r-2,y-1,2*r+4,1.4);
      c.beginPath();c.moveTo(-r-7,y-12);
      c.quadraticCurveTo(-r-3,y-8,0,y-(i===6?20:15));
      c.quadraticCurveTo(r+3,y-8,r+7,y-12);
      c.lineTo(r+2,y-8);c.lineTo(-r-2,y-8);c.fill();
    }
    c.restore();
  }
  const island=compact?77:146;
  const edge=night?'#142739':'#46666c';
  const heightAt=dx=>154-29*Math.max(0,1-Math.abs(dx)/island)**.7+Math.sin(dx*.1)*2;
  const shore=[];
  for(let dx=-island;dx<=island;dx++){
    const x=towerX+dx,y=heightAt(dx);
    shore.push([x,y+random()*2]);
    if(random()<.47)pine(x,y+3,Math.min(14,(154-y)*.8)*(.3+random()),edge);
  }
  shape([[towerX-island,155],...shore,[towerX+island,155]],edge);
  pagoda(towerX,129);
  for(let j=0;j<55;j++){
    const dx=(random()-.5)*island*1.66;
    pine(towerX+dx,heightAt(dx)+9,Math.min(155-heightAt(dx),7+random()*25),ink);
  }
  shape([[towerX-island,155],[towerX-45,145],[towerX+29,138],[towerX+island,155]],ink);
  c.save();c.beginPath();c.rect(towerX-island,155,2*island,45);c.clip();
  reflection(155,45,.35);c.restore();
  // Shoreline and distant birds.
  ridge([[0,81],[.08,120],[.16,118],[.22,151],[.36,156],[.4,170],[.48,247],[.81,235],[.9,162],[.96,143],[1,116]],.62,edge,ink,160,7);
  ridge([[0,135],[.05,150],[.13,182],[.21,216],[.86,239],[.93,186],[1,156]],.55,ink,ink,203,6);
  for(let i=0;i<90;i++){
    const right=random()>.5, d=random()**1.6;
    const x=(right?1-.093*d:.12*d)*W;
    pine(x,(right?166:142)+d*49,random()*44*(1-d)+6,ink);
  }
  if(!night){
    for(const [dx,dy,size] of [[0,0,7],[19,-9,5],[-17,4,4],[4,-14,4],[31,-5,3]]){
      const x=compact?W*.32+dx:W*.44+dx, y=compact?39+dy:60+dy;
      c.beginPath();c.moveTo(x-size,y-size*.4);c.quadraticCurveTo(x-2,y-2,x,y+1);
      c.quadraticCurveTo(x+2,y-3,x+size,y-size*.65);c.strokeStyle='#485d65';c.lineWidth=1;c.stroke();
    }
  }
}
new ResizeObserver(drawLandscape).observe($('.banner'));
function applyTheme(dark) {
  root.classList.toggle('dark',dark);
  $('#theme use').setAttribute('href',dark?'#sun':'#moon');
  $('#theme').setAttribute('aria-pressed',dark);
  drawLandscape();
}
applyTheme(systemTheme.matches);
// A manual change lasts until the next system appearance change or page load.
$('#theme').onclick = () => applyTheme(!root.classList.contains('dark'));
const followSystem = event => applyTheme(event.matches);
if (systemTheme.addEventListener) systemTheme.addEventListener('change',followSystem);
else systemTheme.addListener(followSystem);

$('#language').onclick = () => {
  zh = !zh;
  root.lang = zh?'zh-CN':'en';
  translated.forEach(el=>el.innerHTML = zh ? el.dataset.zh : el.dataset.en);
  $('.avatar').alt = $('h1').textContent;
  $('#theme').setAttribute('aria-label',zh?'深色模式':'Dark mode');
  $('#menu').setAttribute('aria-label',zh?'菜单':'Menu');
  highlight();
};
highlight();
