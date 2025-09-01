const el = (id) => document.getElementById(id);

function calcBMI(h, w){
  if(!h||!w) return null;
  return Math.round((w/((h/100)**2))*10)/10;
}
function logistic(z){ return 1/(1+Math.exp(-z)); }

function predictDiabetes(v){
  let z=-5;
  if(v.age>45) z+=0.05*(v.age-45);
  z+=0.09*(v.bmi-25);
  z+=0.03*v.sugar;
  z+=-0.04*v.fv;
  if(v.activity==="sedentary") z+=0.3;
  if(v.sys>=140||v.dia>=90) z+=0.5;
  if(v.famHx) z+=0.6;
  return logistic(z);
}
function predictHypertension(v){
  let z=-4;
  if(v.age>40) z+=0.06*(v.age-40);
  z+=0.08*(v.bmi-25);
  if(v.hr>85) z+=0.3;
  if(v.sys>=140||v.dia>=90) z+=1;
  return logistic(z);
}

function pct(n){return Math.round(n*100);}
function riskColor(p){
  if(p<30) return "low";
  if(p<60) return "med";
  return "high";
}
function bar(p){
  return `<div class="bar"><div class="fill ${riskColor(p)}" style="width:${p}%"></div></div>`;
}

function render(v){
  const dm=pct(predictDiabetes(v));
  const ht=pct(predictHypertension(v));
  el("results").innerHTML=`
    <div class="result-box">
      <h4>Risk Estimates</h4>
      <div class="risk">
        <span>Diabetes Risk:</span>
        <span class="badge ${riskColor(dm)}">${dm}%</span>
        ${bar(dm)}
      </div>
      <div class="risk">
        <span>Hypertension Risk:</span>
        <span class="badge ${riskColor(ht)}">${ht}%</span>
        ${bar(ht)}
      </div>
    </div>`;
}

function collect(){
  return {
    age:+el("age").value||0,
    sex:el("sex").value,
    height:+el("height").value||0,
    weight:+el("weight").value||0,
    bmi:+el("bmi").value||0,
    hr:+el("hr").value||0,
    sys:+el("sys").value||0,
    dia:+el("dia").value||0,
    sugar:+el("sugar").value||0,
    fv:+el("fv").value||0,
    processed:+el("processed").value||0,
    activity:el("activity").value,
    famHx:el("famHx").checked
  }
}

function update(){
  const v=collect();
  if(v.height&&v.weight){ el("bmi").value=calcBMI(v.height,v.weight)||""; }
  if(v.age && v.hr && v.sys && v.dia) render(v);
}

document.addEventListener("DOMContentLoaded",()=>{
  document.querySelectorAll("input,select").forEach(inp=>{
    inp.addEventListener("input",update);
  });

  // Telemedicine (unchanged)
  let api=null, room=null;
  el("start-call").addEventListener("click",()=>{
    if(!room){ room="HealthDemo-"+Math.random().toString(36).slice(2,8); }
    el("invite-link").value=`https://meet.jit.si/${room}`;
    if(api) return;
    api=new JitsiMeetExternalAPI("meet.jit.si",{
      roomName:room,
      parentNode:el("telemedicine"),
      width:"100%",height:400
    });
    api.addEventListener("readyToClose",()=>{api.dispose();api=null;room=null;el("telemedicine").innerHTML="";});
  });
  el("copy-link").addEventListener("click",()=>navigator.clipboard.writeText(el("invite-link").value));
});
