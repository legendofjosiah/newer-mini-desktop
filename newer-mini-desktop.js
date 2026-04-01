(function(){
if(document.getElementById("miniDesktopContainer")) return;

// ---- Mini Desktop Container ----
const miniDesktopContainer=document.createElement("div");
miniDesktopContainer.id="miniDesktopContainer";
miniDesktopContainer.style.cssText=`
position:fixed; bottom:20px; right:20px;
width:400px; height:300px;
background:linear-gradient(145deg,#6fa8dc,#3d85c6);
border:3px solid #222; border-radius:10px;
z-index:999999;
box-shadow:5px 5px 20px rgba(0,0,0,0.6);
display:flex; flex-direction:column;
font-family:sans-serif;
`;

// ---- Title Bar ----
const titleBar=document.createElement("div");
titleBar.style.cssText=`
background:#222; color:white; padding:5px; cursor:move;
display:flex; justify-content:space-between; align-items:center;
border-top-left-radius:8px; border-top-right-radius:8px;
`;
titleBar.innerHTML=`<span>MiniDesktop</span>`;
const closeBtn=document.createElement("button");
closeBtn.innerText="X";
closeBtn.style.cssText="background:red;color:white;border:none;padding:2px 6px;border-radius:4px;cursor:pointer;";
closeBtn.onclick=()=>miniDesktopContainer.remove();
titleBar.appendChild(closeBtn);
miniDesktopContainer.appendChild(titleBar);

// ---- Workspace Area ----
const workspaceArea=document.createElement("div");
workspaceArea.style.cssText=`
flex:1; display:flex; flex-wrap:wrap; padding:10px; gap:10px;
background:linear-gradient(to bottom,#6fa8dc,#3d85c6);
position:relative;
overflow:hidden;
`;
miniDesktopContainer.appendChild(workspaceArea);

// ---- Taskbar ----
const desktopTaskbar=document.createElement("div");
desktopTaskbar.style.cssText=`
height:30px; background:#111; color:white; display:flex; align-items:center; padding:0 5px;
border-bottom-left-radius:8px; border-bottom-right-radius:8px;
`;
desktopTaskbar.innerHTML="<span style='font-size:12px;'>Start</span>";
miniDesktopContainer.appendChild(desktopTaskbar);

document.body.appendChild(miniDesktopContainer);

// ---- Drag Desktop ----
let dragging=false, offsetX=0, offsetY=0;
titleBar.addEventListener("mousedown", e => { dragging=true; offsetX=e.clientX-miniDesktopContainer.offsetLeft; offsetY=e.clientY-miniDesktopContainer.offsetTop; });
document.addEventListener("mouseup", ()=>dragging=false);
document.addEventListener("mousemove", e=>{if(dragging){miniDesktopContainer.style.left=(e.clientX-offsetX)+"px"; miniDesktopContainer.style.top=(e.clientY-offsetY)+"px";}});

// ---- Apps ----
const desktopApps=[
  {name:"NumCrunch", emoji:"🧮"},
  {name:"QuickPad", emoji:"📒"},
  {name:"TimeKeeper", emoji:"⏱️"},
  {name:"SlitherDash", emoji:"🐍"},
  {name:"PixelBrush", emoji:"🎨"},
  {name:"BumperBlast", emoji:"🎱"},
  {name:"WorldPlay", emoji:"🌍"},
  {name:"TetraDrop", emoji:"🟦"},    // Tetris
  {name:"TubePlayer", emoji:"📺"},  // Embedded YouTube
  {name:"Page Control", emoji:"⚡"} // Custom panel
];

function openAppWindow(title, contentHTML){
  const win=document.createElement("div");
  win.style.cssText=`
    position:absolute; top:50px; left:50px; width:250px; height:180px;
    background:#fff; border:2px solid #555; border-radius:6px;
    display:flex; flex-direction:column; box-shadow:3px 3px 15px rgba(0,0,0,0.5);
    z-index:10;
  `;
  const winTitle=document.createElement("div");
  winTitle.style.cssText="background:#444; color:white; padding:3px; cursor:move; display:flex; justify-content:space-between; align-items:center;";
  winTitle.innerHTML=`<span>${title}</span>`;
  const winClose=document.createElement("button");
  winClose.innerText="X";
  winClose.style.cssText="background:red;color:white;border:none;padding:1px 4px;border-radius:3px;cursor:pointer;";
  winTitle.appendChild(winClose);
  win.appendChild(winTitle);

  const content=document.createElement("div");
  content.style.cssText="flex:1;padding:3px;overflow:auto;font-size:12px;";
  content.innerHTML=contentHTML;
  win.appendChild(content);

  // Drag window individually
  let winDrag=false, dx=0, dy=0;
  winTitle.addEventListener("mousedown", e => { winDrag=true; dx=e.clientX-win.offsetLeft; dy=e.clientY-win.offsetTop; });
  document.addEventListener("mouseup", ()=>winDrag=false);
  document.addEventListener("mousemove", e=>{if(winDrag){win.style.left=(e.clientX-dx)+"px"; win.style.top=(e.clientY-dy)+"px";}});

  miniDesktopContainer.appendChild(win);
  return {win, content, winClose};
}

// ---- Add App Icons ----
desktopApps.forEach(app=>{
  const icon=document.createElement("div");
  icon.style.cssText="width:60px;height:60px;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;color:white;text-shadow:1px 1px 2px #000;font-size:12px;";
  icon.innerHTML=`<div style="font-size:24px;">${app.emoji}</div>${app.name}`;
  workspaceArea.appendChild(icon);

  icon.onclick=()=>{
    // ---------- Calculator ----------
    if(app.name==="NumCrunch"){
      openAppWindow("NumCrunch",`
        <input type="text" id="calcInput" style="width:90%;margin-bottom:2px;">
        <button style="font-size:12px;" onclick="try{document.getElementById('calcInput').value=Function('return ('+document.getElementById('calcInput').value+')')()}catch{alert('Invalid expression')}">Calc</button>
      `);
    }

    // ---------- Notes ----------
    if(app.name==="QuickPad"){
      openAppWindow("QuickPad",'<textarea style="width:100%;height:100%;font-size:12px;"></textarea>');
    }

    // ---------- Clock ----------
    if(app.name==="TimeKeeper"){
      const {content}=openAppWindow("TimeKeeper",'<div id="clockDisplay" style="font-size:14px;"></div>');
      setInterval(()=>{content.querySelector("#clockDisplay").innerText=new Date().toLocaleTimeString();},1000);
    }

    // ---------- Snake ----------
    if(app.name==="SlitherDash"){
      const {win, content, winClose}=openAppWindow("SlitherDash",'<canvas width="200" height="150" style="background:#000;"></canvas>');
      const canvas = content.querySelector("canvas");
      const ctx = canvas.getContext("2d");
      let snake=[{x:10,y:10}], dx=10, dy=0, food={x:100,y:50}, gameOver=false;
      function draw(){ctx.fillStyle="#000"; ctx.fillRect(0,0,canvas.width,canvas.height); ctx.fillStyle="#0f0"; snake.forEach(s=>ctx.fillRect(s.x,s.y,10,10)); ctx.fillStyle="#f00"; ctx.fillRect(food.x,food.y,10,10);}
      function move(){if(gameOver) return; const head={x:snake[0].x+dx,y:snake[0].y+dy}; if(head.x<0||head.x>=canvas.width||head.y<0||head.y>=canvas.height||snake.some(s=>s.x===head.x&&s.y===head.y)){gameOver=true;return;} snake.unshift(head); if(head.x===food.x&&head.y===food.y){food={x:Math.floor(Math.random()*20)*10,y:Math.floor(Math.random()*15)*10};} else {snake.pop();}}
      document.addEventListener("keydown",e=>{if(e.key==="ArrowUp"&&dy===0){dx=0;dy=-10;}if(e.key==="ArrowDown"&&dy===0){dx=0;dy=10;}if(e.key==="ArrowLeft"&&dx===0){dx=-10;dy=0;}if(e.key==="ArrowRight"&&dx===0){dx=10;dy=0;}});
      const intervalId=setInterval(()=>{move(); draw();},150);
      winClose.onclick = () => { clearInterval(intervalId); win.remove(); };
    }

    // ---------- Paint ----------
    if(app.name==="PixelBrush"){
      const {content}=openAppWindow("PixelBrush",'<canvas width="200" height="150" style="background:#fff;border:1px solid #000;"></canvas>');
      const canvas = content.querySelector("canvas");
      const ctx = canvas.getContext("2d");
      let drawing=false;
      canvas.onmousedown=e=>{drawing=true; ctx.beginPath(); ctx.moveTo(e.offsetX,e.offsetY);}
      canvas.onmouseup=()=>drawing=false;
      canvas.onmousemove=e=>{if(drawing){ctx.lineTo(e.offsetX,e.offsetY); ctx.stroke();}}
    }

    // ---------- Pinball ----------
    if(app.name==="BumperBlast"){
      const {win, content, winClose}=openAppWindow("BumperBlast",'<canvas width="200" height="150" style="background:#222;"></canvas>');
      const canvas = content.querySelector("canvas");
      const ctx = canvas.getContext("2d");
      let ball={x:100,y:75,dx:2,dy:2,r:5};
      function draw(){ctx.fillStyle="#222"; ctx.fillRect(0,0,canvas.width,canvas.height); ctx.fillStyle="#ff0"; ctx.beginPath(); ctx.arc(ball.x,ball.y,ball.r,0,2*Math.PI); ctx.fill();}
      function move(){ball.x+=ball.dx; ball.y+=ball.dy; if(ball.x<0||ball.x>canvas.width) ball.dx*=-1; if(ball.y<0||ball.y>canvas.height) ball.dy*=-1;}
      const intervalId=setInterval(()=>{move(); draw();},20);
      winClose.onclick = () => { clearInterval(intervalId); win.remove(); };
    }

    // ---------- WorldPlay ----------
    if(app.name==="WorldPlay"){
      // Physics Sandbox code here...
    }

    // ---------- Tetris ----------
    if(app.name==="TetraDrop"){
      // Tetris code here...
    }

    // ---------- Embedded YouTube ----------
    if(app.name==="TubePlayer"){
      openAppWindow("TubePlayer", `<iframe width="200" height="150" src="https://www.youtube.com/embed/dQw4w9WgXcQ" frameborder="0" allowfullscreen></iframe>`);
    }

    // ---------- Page Control ----------
    if(app.name==="Page Control"){
      const {win, content, winClose} = openAppWindow("Page Control", "<div id='pageControlContainer'></div>");
      const w = document.createElement("div");
      w.id = "pageWrapper";
      w.contentEditable = true;
      while(document.body.firstChild) w.appendChild(document.body.firstChild);
      document.body.appendChild(w);

      const p = document.createElement("div");
      p.id = "editorPanel";
      p.contentEditable = false;
      p.style.position = "absolute";
      p.style.top = "20px";
      p.style.right = "20px";
      p.style.zIndex = "999999";
      p.style.background = "black";
      p.style.color = "white";
      p.style.padding = "12px";
      p.style.borderRadius = "10px";
      p.style.fontFamily = "monospace";
      p.style.cursor = "move";
      p.style.width = "220px";
      p.style.boxShadow = "0 0 10px rgba(0,0,0,0.6)";
      p.style.userSelect = "none";
      p.innerHTML = `<b>⚡ PANEL</b><br>
        Font:<br><input type="text" placeholder="Font" style="width:100%;"><br>
        Text Color:<br><input type="color" style="width:100%;"><br>
        BG Color:<br><input type="color" style="width:100%;"><br>
        Blur:<br><input type="range" min="0" max="10" value="0" style="width:100%;"><br>
        Brightness:<br><input type="range" min="50" max="200" value="100" style="width:100%;"><br>
        <button style="width:100%;">🔄 Spin</button><br>
        <button style="width:100%;">Add Text Box</button><br>
        <button style="width:100%;">Delete Mode</button><br>
        <button style="width:100%;">Reset</button>`;
      w.appendChild(p);

      const i = p.getElementsByTagName("input"), b = p.getElementsByTagName("button");
      let dm = false;
      i[0].oninput = ()=>{w.style.fontFamily=i[0].value;};
      i[1].oninput = ()=>{w.style.color=i[1].value; w.querySelectorAll("*").forEach(e=>e.style.color="inherit");};
      i[2].oninput = ()=>{document.body.style.backgroundColor=i[2].value;};
      function f(){w.style.filter="blur("+i[3].value+"px) brightness("+i[4].value+"%)";}
      i[3].oninput = i[4].oninput = f;
      b[0].onclick = ()=>{w.style.transition="transform 1s ease"; w.style.transform="rotate(360deg)"; setTimeout(()=>{w.style.transition=""; w.style.transform="rotate(0deg)";},1000);};
      b[1].onclick = ()=>{
          const e=document.createElement("div");
          e.contentEditable=true; e.innerText="Edit Me";
          e.style.position="absolute"; e.style.top="100px"; e.style.left="100px"; e.style.minWidth="100px"; e.style.minHeight="40px";
          e.style.padding="10px"; e.style.border="2px dashed white"; e.style.background="rgba(0,0,0,0.3)";
          e.style.color=i[1].value||"white"; e.style.fontFamily=i[0].value||"inherit"; e.style.cursor="move"; e.style.zIndex="999998";
          w.appendChild(e);
          let d=false,ox,oy;
          e.addEventListener("mousedown",a=>{if(a.target.tagName!=="INPUT"&&a.target.tagName!=="BUTTON"){d=true;ox=a.clientX-e.offsetLeft;oy=a.clientY-e.offsetTop;a.stopPropagation();}});
          document.addEventListener("mousemove",a=>{if(d){e.style.left=(a.clientX-ox)+"px";e.style.top=(a.clientY-oy)+"px";}});
          document.addEventListener("mouseup",()=>{d=false;});
      };
      b[2].onclick = ()=>{dm=!dm; b[2].style.background=dm?"red":"";};
      document.addEventListener("click",a=>{if(dm&&!p.contains(a.target))a.target.remove();});
      b[3].onclick = ()=>{w.removeAttribute("style");document.body.removeAttribute("style");};
      let ox,oy,d=false;
      p.addEventListener("mousedown",e=>{if(e.target.tagName!=="INPUT"&&e.target.tagName!=="BUTTON"){d=true;ox=e.clientX-p.offsetLeft;oy=e.clientY-p.offsetTop;e.stopPropagation();}});
      document.addEventListener("mousemove",e=>{if(d){p.style.left=(e.clientX-ox)+"px";p.style.top=(e.clientY-oy)+"px";p.style.right="auto";}});
      document.addEventListener("mouseup",()=>{d=false;});
      p.addEventListener("click",e=>e.stopPropagation());
    }
  };
});
})();
