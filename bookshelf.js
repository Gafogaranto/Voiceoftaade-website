/* Original Voiceoftaade Publications bookshelf content and reader interactions. */
(() => {
const premium=[
{id:"life-as-a-case-study",title:"Life as a Case Study",author:"Taiwo Abdulgafar Adekunle",kind:"premium",ownerOnly:true,description:"A reflective nonfiction project that invites readers to examine human experience through the laboratory of perspective: observing events, testing interpretations, and reconsidering accomplishment, failure, faith, destiny, ambition, emotion, relationships, and what it means to live well. Manuscript in development; selected chapter previews are available.",themes:["Perspective","Human experience","Accomplishment","Failure and comparison","Faith and destiny","Ambition and emotion","Possessions and relationships","Purpose and choice"],chapters:["Life Is the Subject, Not the Answer","What Happens and What We Think It Means","Why People Can Be So Different","Experience Is Evidence, Not a Universal Rule","The Limits of What We Know About Another Life","What Does It Mean to Be Accomplished?","Who Decides Who Is Falling Behind?","Progress Has More Than One Clock","Failure Is an Event, Not an Identity","The Cost of Comparing Lives","What We Expect Life to Give Us","What Life Requires of Us","Faith, Doubt, and the Stories We Live By","Destiny, Choice, and the Unknown","Ambition and the Price of Wanting","Anxiety and the Future We Imagine","Emotions as Signals, Not Final Verdicts","The Story We Tell Ourselves","Possessions and the Meaning of Enough","Love, Attachment, and Belonging","Trust, Conflict, and the Work of Understanding","Family, Society, and Inherited Expectations","The Crowd, Influence, and Borrowed Opinions","Opportunity and Unequal Starting Points","When Experience Misleads","Changing a Perspective Without Denying Reality","Choices, Consequences, and What We Cannot Control","A More Honest Measure of Success","The Reader’s Laboratory","The Examination Never Truly Ends"],buy:"store.html?product=life-as-a-case-study"},
{id:"life-hacks",title:"Series of Life Hacks to Live By",author:"Taiwo Abdulgafar Adekunle",kind:"premium-free",description:"A free premium shelf edition: a reflective collection on perspective, stillness, discipline, time, love, marriage, boundaries, fear, failure, humility, and modern life.",themes:["Wisdom","Relationships","Discipline","Mindset","Purpose"],chapters:["Foundations of a Good Life","Matters of the Heart","Mindset and Motivation","Social Truth & Modern Struggles","Spiritual & Personal Depth","Final Words and Life Hacks Index"],read:"reader.html?mode=official-free"}
];
const free=const free=window.VOT_FREE_BOOKS||[];

const $=id=>document.getElementById(id),premiumShelf=$("premiumShelf"),freeShelf=$("freeShelf"),details=$("bookDetails"),reader=$("bookReader"),backdrop=$("bookModalBackdrop");
function closeDetails(){details.hidden=true;if(backdrop)backdrop.hidden=true;document.body.classList.remove("modal-open")}
function openDetails(){details.hidden=false;if(backdrop)backdrop.hidden=false;document.body.classList.add("modal-open");setTimeout(()=> $("closeDetails").focus(),0)}
let activeBook=null,pages=[],pageIndex=0,fontSize=18;
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function spine(book,isPremium){
 const b=document.createElement("button");b.type="button";b.className="library-book "+(isPremium?"premium-book":"free-book");b.dataset.bookId=book.id;
 const cover=window.VOT_BOOK_COVERS?.[book.id]||{src:"assets/voiceoftaade-logo-on-light.svg",alt:book.title};
 b.setAttribute("aria-label","Open the cover of "+book.title+" by Taiwo Abdulgafar");
 b.innerHTML='<span class="book-volume"><img class="book-volume-cover" src="'+cover.src+'" alt="'+esc(cover.alt||("Photographic cover for "+book.title))+'" loading="lazy" decoding="async"><span class="book-volume-shade"></span><span class="book-volume-brand"><img src="assets/voiceoftaade-app-icon.svg" alt=""><span><strong>Voiceoftaade</strong><small>Publications</small></span></span><span class="book-volume-title">'+esc(book.title)+'</span><span class="book-volume-author">Taiwo Abdulgafar</span></span>';
 b.addEventListener("click",()=>{if(b.classList.contains("book-opening"))return;b.classList.add("book-opening");b.setAttribute("aria-busy","true");window.setTimeout(()=>{b.classList.remove("book-opening");b.removeAttribute("aria-busy");showDetails(book)},260)});
 return b
}
premium.forEach(b=>premiumShelf.appendChild(spine(b,true)));
function renderFree(query){freeShelf.replaceChildren();const q=(query||"").toLowerCase().trim();const matches=free.filter(b=>!q||[b.title,b.description,...b.themes].join(" ").toLowerCase().includes(q));if(!matches.length){const p=document.createElement("p");p.className="shelf-no-results";p.textContent="No free titles match that search. Try love, purpose, discipline, or wisdom.";freeShelf.appendChild(p);return}for(let start=0;start<matches.length;start+=20){const scroller=document.createElement("div");scroller.className="free-shelf-scroll";scroller.setAttribute("role","group");scroller.setAttribute("aria-label","Swipeable free books shelf "+(Math.floor(start/20)+1));const row=document.createElement("div");row.className="shelf-board free-board";matches.slice(start,start+20).forEach(book=>row.appendChild(spine(book,false)));scroller.appendChild(row);freeShelf.appendChild(scroller)}}
renderFree("");
const vtSupabaseUrl="https://qnnmbngxunmjerpeoxrr.supabase.co";
const vtSupabaseKey="sb_publishable_S2_edmXWLvlB4P5Pyr-hDg_JLnP0F67";
const vtAuthStorage={
 getItem(key){try{return localStorage.getItem(key)||sessionStorage.getItem(key)}catch(_){return null}},
 setItem(key,value){try{const inSession=sessionStorage.getItem(key)!==null&&localStorage.getItem(key)===null;(inSession?sessionStorage:localStorage).setItem(key,value)}catch(_){}},
 removeItem(key){try{localStorage.removeItem(key);sessionStorage.removeItem(key)}catch(_){}}
};
const vtSupabase=window.supabase?.createClient(vtSupabaseUrl,vtSupabaseKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,storage:vtAuthStorage}});
async function isVoiceoftaadeOwner(){
 if(!vtSupabase)return false;
 const {data:{session}}=await vtSupabase.auth.getSession();
 if(!session?.user)return false;
 const {data,error}=await vtSupabase.from("community_platform_roles").select("role").eq("user_id",session.user.id).maybeSingle();
 return !error&&data?.role==="owner";
}
async function renderOwnerManuscriptAccess(actions,note){
 actions.replaceChildren();
 note.textContent="Checking your signed in owner permission…";
 const owner=await isVoiceoftaadeOwner();
 if(!owner){
  const preview=document.createElement("a");preview.className="button button-gold";preview.href="life-a-case-study.html";preview.textContent="Explore the book and chapter previews";
  actions.appendChild(preview);
  note.textContent="Manuscript in development. Explore the book concept, working chapter outline and currently available chapter previews.";
  return;
 }
 const path="life-a-case-study/life-a-case-study.pdf";
 const {data:list,error:listError}=await vtSupabase.storage.from("premium-ebooks").list("life-a-case-study",{limit:20});
 const existing=!listError&&list?.some(item=>item.name==="life-a-case-study.pdf");
 if(existing){
  const open=document.createElement("button");open.type="button";open.className="button button-gold";open.textContent="Open my private manuscript ↗";
  open.addEventListener("click",async()=>{
   open.disabled=true;open.textContent="Preparing secure reading link…";
   const {data,error}=await vtSupabase.storage.from("premium-ebooks").createSignedUrl(path,300);
   if(error||!data?.signedUrl){open.disabled=false;open.textContent="Try opening manuscript again";note.textContent="The private manuscript could not be opened. Please try again.";return}
   window.open(data.signedUrl,"_blank","noopener,noreferrer");open.disabled=false;open.textContent="Open my private manuscript ↗";
  });
  actions.appendChild(open);
  note.textContent="Owner access confirmed. This edition is stored privately; the temporary reading link expires after five minutes.";
 }else{
  const label=document.createElement("label");label.className="button button-outline";label.textContent="Upload master PDF / EPUB";
  const input=document.createElement("input");input.type="file";input.accept=".pdf,.epub,application/pdf,application/epub+zip";input.hidden=true;
  label.appendChild(input);actions.appendChild(label);
  input.addEventListener("change",async()=>{
   const file=input.files?.[0];if(!file)return;
   const valid=file.type==="application/pdf"||file.type==="application/epub+zip"||/\.(pdf|epub)$/i.test(file.name);
   if(!valid){note.textContent="Please choose a PDF or EPUB edition.";return}
   if(file.size>10*1024*1024){note.textContent="The file exceeds the private vault's 10 MB limit.";return}
   label.textContent="Uploading private edition…";label.appendChild(input);input.disabled=true;
   const contentType=file.name.toLowerCase().endsWith(".epub")?"application/epub+zip":"application/pdf";
   const {error}=await vtSupabase.storage.from("premium-ebooks").upload(path,file,{upsert:true,contentType,cacheControl:"0"});
   if(error){note.textContent="Upload failed: "+error.message;label.textContent="Upload master PDF / EPUB";input.disabled=false;return}
   note.textContent="Private edition uploaded successfully. Close and reopen this book to access it.";
   label.remove();
  });
  note.textContent=listError?"Owner permission confirmed, but the private vault could not be checked. Refresh and try again.":"Owner permission confirmed. Upload the final PDF or EPUB master edition here; it will be stored in the private premium vault, not on the public website.";
 }
}
function buildBookJacketMarkup(book){
 const cover=window.VOT_BOOK_COVERS?.[book.id]||{src:"assets/voiceoftaade-logo-on-light.svg",alt:book.title};
 const logo='<img src="assets/voiceoftaade-app-icon.svg" alt="" loading="lazy">';
 const brand='<div class="jacket-brand">'+logo+'<span><strong>Voiceoftaade</strong><small>Publications</small></span></div>';
 const description=esc(book.description||"A Voiceoftaade Publications reading edition.");
 return '<div class="book-jacket-layout"><section class="book-jacket-back">'+brand+'<p class="jacket-eyebrow">ABOUT THIS BOOK</p><h3>'+esc(book.title)+'</h3><p>'+description+'</p><div class="jacket-back-footer"><span>Read. Reflect. Live deliberately.</span><strong>Taiwo Abdulgafar</strong></div></section><div class="book-jacket-spine"><img src="assets/voiceoftaade-app-icon.svg" alt="" loading="lazy"><span class="spine-brand">VOICEOFTAADE</span><small class="spine-publisher">PUBLICATIONS</small><strong>'+esc(book.title)+'</strong><em>Taiwo Abdulgafar</em></div><section class="book-jacket-front"><img class="jacket-photo" src="'+cover.src+'" alt="'+esc(cover.alt||("Photographic cover for "+book.title))+'" loading="lazy" decoding="async"><span class="jacket-photo-shade"></span><div class="jacket-front-brand">'+brand+'</div><h3>'+esc(book.title)+'</h3><div class="jacket-front-footer"><span>VOICEOFTAADE PUBLICATIONS</span><strong>Taiwo Abdulgafar</strong></div></section></div>'
}
function showDetails(book){activeBook=book;const copyrightYear=/life\s*:\s*a\s*case\s*study/i.test(book.title)?2026:/series\s+of\s+life\s+hacks\s+to\s+live\s+by/i.test(book.title)?2024:2026;const copyrightText=$("bookCopyrightText");if(copyrightText)copyrightText.textContent="Copyright © "+copyrightYear+" Taiwo Abdulgafar Adekunle. All rights reserved. Published by Voiceoftaade Publications. No unauthorised reproduction, distribution, or adaptation; except as permitted by applicable law.";reader.hidden=true;openDetails();const paid=book.kind==="premium",freePremium=book.kind==="premium-free";$("detailLabel").textContent=paid?"PREMIUM · PAID PUBLICATION":freePremium?"PREMIUM · FREE PUBLICATION":"FREE ORIGINAL BOOK";$("detailTitle").textContent=book.title;$("detailByline").textContent=(book.author||"Voiceoftaade")+" · Voiceoftaade Publications";$("detailDescription").textContent=book.description;$("detailThemes").innerHTML=book.themes.map(t=>'<span class="detail-chip">'+esc(t)+'</span>').join("");$("detailChapters").innerHTML=book.chapters.map(c=>'<li>'+esc(Array.isArray(c)?c[0]:c)+'</li>').join("");const art=$("detailArt");art.classList.add("book-jacket-preview");art.innerHTML=buildBookJacketMarkup(book);const actions=$("detailActions");actions.replaceChildren();if(book.ownerOnly){renderOwnerManuscriptAccess(actions,$("detailNote"))}else if(paid){const a=document.createElement("a");a.className="button button-gold";a.href=book.buy;a.textContent="View in Voiceoftaade Store ↗";actions.appendChild(a);$("detailNote").textContent="Premium publication. Purchase access will be enabled when the official store listing is ready."}else if(freePremium){const a=document.createElement("a");a.className="button button-gold";a.href=book.read;a.textContent="Read free in the Reading Room ↗";actions.appendChild(a);$("detailNote").textContent="This title keeps its place on the premium bookshelf for its featured presentation, but the book itself is free. No purchase is required."}else{const r=document.createElement("button");r.className="button button-dark";r.type="button";r.textContent="Start reading · 31 sections";r.addEventListener("click",()=>startReading(book));actions.appendChild(r);const s=document.createElement("button");s.className="button button-outline";s.type="button";s.textContent="Share this book ↗";s.addEventListener("click",()=>shareBook(book));actions.appendChild(s);$("detailNote").textContent="Expanded free reading edition: six detailed chapters, realistic scenarios, practical exercises, reflection questions, and a final reminder to carry into daily life."} }
function buildPages(book){const out=[];book.chapters.forEach((c,i)=>{const n=i+1;out.push({title:"Chapter "+n+" · "+c[0],kind:"Story and real life scenario",body:c[1]});out.push({title:"Chapter "+n+" · The central idea",kind:"Detailed reflection",body:c[2]});out.push({title:"Chapter "+n+" · Practical lesson",kind:"Practical application",body:c[3]});out.push({title:"Chapter "+n+" · Questions to sit with",kind:"Reflection questions",body:"Consider the chapter in the context of your life. What feels familiar? What challenges an assumption? What detail helps you see the issue differently? Think of a real situation at home, in study, at work, or in a friendship. What did you know at the time, what did you assume, and what other response was available? You do not need a perfect answer now. Write what you know, what remains uncertain, and what you want to understand more clearly.",prompt:"What honest question has this chapter helped you ask?"});out.push({title:"Chapter "+n+" · Put the idea into practice",kind:"Action page",body:"Turn the idea into one modest action that fits ordinary circumstances. Decide when it happens, what might make it difficult, and how you will adjust if the first attempt does not work. If another person is involved, be clear about what you need and remain open to their perspective. The aim is not to prove your worth through a perfect result; it is to learn from a deliberate attempt and return with better information.",prompt:"My next step is…"});});out.push({title:"Final reminder · "+book.title,kind:"Closing reflection",body:book.finalReminder||"Carry one useful lesson into your next ordinary decision. Choose a realistic action, review what happens, and allow experience to deepen your judgment.",prompt:"What is the one reminder from this book you want to practise this week?"});return out}
function startReading(book){if(book.kind==="premium")return;window.location.href="reader.html?mode=free&book="+encodeURIComponent(book.id)}
function renderPage(){const p=pages[pageIndex];$("readerChapterTitle").textContent=p.title;$("readerPageText").innerHTML='<p class="reader-kind">'+esc(p.kind)+'</p><p>'+esc(p.body)+'</p>'+(p.prompt?'<div class="reader-prompt"><strong>Write or think about this</strong><p>'+esc(p.prompt)+'</p></div>':"");$("pageCounter").textContent="Section "+(pageIndex+1)+" of "+pages.length;$("previousPage").disabled=pageIndex===0;$("nextPage").textContent=pageIndex===pages.length-1?"Finish reading ✓":"Next →";$("readerPage").style.fontSize=fontSize+"px"}
async function shareBook(book){const url=location.href.split("#")[0]+"#"+book.id,data={title:book.title,text:"Read "+book.title+" from Voiceoftaade Publications.",url};try{if(navigator.share)await navigator.share(data);else if(navigator.clipboard){await navigator.clipboard.writeText(data.text+" "+url);alert("Book link copied. Share it with a reader.")}else prompt("Copy this book link:",url)}catch(e){if(e.name!=="AbortError")prompt("Copy this book link:",url)}}
$("shelfSearch").addEventListener("input",e=>renderFree(e.target.value));$("closeDetails").addEventListener("click",closeDetails);if(backdrop)backdrop.addEventListener("click",closeDetails);$("closeReader").addEventListener("click",()=>reader.hidden=true);document.addEventListener("keydown",e=>{if(e.key==="Escape"){if(readingModal&&!readingModal.hidden)closeReadingModal();else if(!details.hidden)closeDetails();else if(!reader.hidden)reader.hidden=true}});
$("previousPage").addEventListener("click",()=>{if(pageIndex>0){pageIndex--;renderPage();$("readerPage").scrollIntoView({behavior:"smooth",block:"start"})}});
$("nextPage").addEventListener("click",()=>{if(pageIndex<pages.length-1){pageIndex++;renderPage();$("readerPage").scrollIntoView({behavior:"smooth",block:"start"})}else{reader.hidden=true;if(activeBook)showDetails(activeBook)}});
$("fontDown").addEventListener("click",()=>{fontSize=Math.max(14,fontSize-1);renderPage()});$("fontUp").addEventListener("click",()=>{fontSize=Math.min(25,fontSize+1);renderPage()});$("backToDetails").addEventListener("click",e=>{e.preventDefault();reader.hidden=true;if(activeBook)showDetails(activeBook)});
const toggle=$("menuToggle"),nav=$("mainNav");if(toggle&&nav){toggle.addEventListener("click",()=>{const open=nav.classList.toggle("open");toggle.setAttribute("aria-expanded",String(open));toggle.textContent=open?"×":"☰"});nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{if(a.classList.contains("nav-dropdown-trigger"))return;nav.classList.remove("open");toggle.setAttribute("aria-expanded","false");toggle.textContent="☰"}))}
const year=$("year");if(year)year.textContent=new Date().getFullYear();
const readingBackdrop=$("readingModalBackdrop"),readingModal=$("readingModal"),readingContent=$("readingModalContent"),readingTitle=$("readingModalTitle"),closeReading=$("closeReadingModal");
function closeReadingModal(){if(readingModal)readingModal.hidden=true;if(readingBackdrop)readingBackdrop.hidden=true;document.body.classList.remove("reading-modal-open")}
function openReadingModal(id){const template=$("reading-template-"+id);if(!template||!readingModal||!readingContent)return;const article=template.content.querySelector("article");if(!article)return;readingTitle.textContent=article.querySelector("h2")?.textContent||"Full manuscript";readingContent.replaceChildren(article.cloneNode(true));readingModal.hidden=false;readingBackdrop.hidden=false;document.body.classList.add("reading-modal-open");if(closeReading)closeReading.focus()}
document.querySelectorAll("[data-reading-id]").forEach(button=>button.addEventListener("click",()=>openReadingModal(button.dataset.readingId)));
if(closeReading)closeReading.addEventListener("click",closeReadingModal);if(readingBackdrop)readingBackdrop.addEventListener("click",closeReadingModal);
const worksheet=$("downloadWorksheet");if(worksheet)worksheet.addEventListener("click",()=>{const text="VOICEOFTAADE PUBLICATIONS\nPERSONAL REFLECTION WORKSHEET\n\n1. What idea stood out to me today?\n\n____________________________\n\n2. What do I know for certain, and what am I assuming?\n\n____________________________\n\n3. What is one perspective I have not considered?\n\n____________________________\n\n4. What boundary or small promise would help me act with intention?\n\n____________________________\n\n5. What is one practical step I will take, and when?\n\n____________________________\n\nRead · Reflect · Live deliberately.\nVoiceoftaade Publications";const blob=new Blob([text],{type:"text/plain;charset=utf-8"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="Voiceoftaade Reflection Worksheet.txt";document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url)});
})();