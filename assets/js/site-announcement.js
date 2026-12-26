(()=> {
  "use strict";
  function lagosDate(){
    const parts=new Intl.DateTimeFormat("en-CA",{
      timeZone:"Africa/Lagos",year:"numeric",month:"2-digit",day:"2-digit"
    }).formatToParts(new Date());
    const values={};
    parts.forEach(part=>{values[part.type]=part.value;});
    return values.year+"-"+values.month+"-"+values.day;
  }
  function messageForDate(date){
    if(date>="2026-12-24"&&date<="2026-12-26") return "MERRY CHRISTMAS · WARM WISHES FROM VOICEOFTAADE PUBLICATIONS";
    if(date>="2026-12-27"&&date<="2026-12-30") return "CLOSING THE YEAR WITH GRATITUDE · VOICEOFTAADE PUBLICATIONS";
    if(date==="2026-12-31") return "A NEW YEAR IS ALMOST HERE · VOICEOFTAADE PUBLICATIONS";
    if(date>="2027-01-01"&&date<="2027-01-07") return "HAPPY NEW YEAR · WARM WISHES FROM VOICEOFTAADE PUBLICATIONS";
    return "VOICEOFTAADE PUBLICATIONS · IDEAS. PERSPECTIVES. PURPOSE.";
  }
  function init(){
    if(!document.body)return;
    let bar=document.querySelector(".announcement");
    const header=document.querySelector(".site-header");
    if(!bar){
      bar=document.createElement("div");
      bar.className="announcement vt-global-announcement";
      bar.setAttribute("role","note");
      if(header&&header.parentNode)header.parentNode.insertBefore(bar,header);
      else document.body.insertBefore(bar,document.body.firstChild);
    }
    bar.classList.add("vt-global-announcement");
    bar.dataset.seasonalAnnouncement="";
    bar.textContent=messageForDate(lagosDate());
    const styles={
      display:"block",width:"100%",minHeight:"34px",boxSizing:"border-box",
      padding:"8px 14px",margin:"0",background:"#ffffff",color:"#244a39",
      textAlign:"center",fontSize:"clamp(.58rem,.78vw,.7rem)",fontWeight:"800",
      lineHeight:"1.35",letterSpacing:".12em",borderBottom:"1px solid #e8e4d9"
    };
    Object.entries(styles).forEach(([key,value])=>bar.style.setProperty(
      key.replace(/[A-Z]/g,char=>"-"+char.toLowerCase()),value,"important"
    ));
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});
  else init();
})();