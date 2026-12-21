(()=>{"use strict";
const $=id=>document.getElementById(id),db=window.supabase?.createClient("https://qnnmbngxunmjerpeoxrr.supabase.co","sb_publishable_S2_edmXWLvlB4P5Pyr-hDg_JLnP0F67"),esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])),first=v=>Array.isArray(v)?v[0]:v,date=v=>v?new Date(v).toLocaleDateString(undefined,{year:"numeric",month:"long",day:"numeric"}):"—";let uid=new URLSearchParams(location.search).get("id");
let user=null,following=false,profileData=null;
const journalNames={"chapter-0":"Perspective","chapter-1":"Stillness","chapter-2":"Discipline","chapter-3":"Wisdom Over Noise","chapter-4":"Time","chapter-5":"Love Without Losing Yourself","chapter-6":"Marriage","chapter-7":"Boundaries","chapter-8":"Loyalty","chapter-9":"Forgiveness","chapter-10":"Laziness and Spiritual Disconnection","chapter-11":"Fear","chapter-12":"Dream","chapter-13":"Failure","chapter-14":"Humility","chapter-15":"Likes and Validation","chapter-16":"Faking and Authenticity","chapter-17":"The Soft Life","chapter-18":"The Hustle","chapter-19":"Mental Peace"};
function feedback(s){$("profileFeedback").textContent=s;}
function withTimeout(promise,label,ms=12000){let timer;return Promise.race([Promise.resolve(promise),new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error(label+" timed out. Please check your connection and try again.")),ms);})]).finally(()=>clearTimeout(timer));}
function showProfileError(error){const message=error?.message||"A connection problem interrupted this profile."; $("profileName").textContent="Reader profile unavailable";feedback(message+" You can retry now.");$("profilePosts").innerHTML='<div class="profile-empty-card"><span>↻</span><h3>We could not load this profile.</h3><p>Your reader data has not been changed. Try the connection again.</p><button type="button" id="retryReaderProfile">Try again</button></div>';$("retryReaderProfile")?.addEventListener("click",()=>location.reload());["publicFavouriteBooks","publicFavourites","publicSaved","publicBookRecommendations","publicReaderRecommendations","publicReadingActivity"].forEach(id=>{const node=$(id);if(node)node.innerHTML='<p class="profile-empty">This section could not be loaded. Refresh to retry.</p>';});}
function tab(name){document.querySelectorAll("[data-profile-tab]").forEach(b=>b.classList.toggle("active",b.dataset.profileTab===name));document.querySelectorAll("[data-profile-panel]").forEach(p=>{p.hidden=p.dataset.profilePanel!==name;p.classList.toggle("active",!p.hidden);});}
document.querySelectorAll("[data-profile-tab]").forEach(b=>b.addEventListener("click",()=>tab(b.dataset.profileTab)));
$("profileMenuButton").addEventListener("click",()=>{const m=$("profileMenu");m.hidden=!m.hidden;$("profileMenuButton").setAttribute("aria-expanded",String(!m.hidden));});
const followDialog=$("followListDialog"),followListItems=$("followListItems");
$("followersLink").addEventListener("click",()=>openFollowList("followers"));
$("followingLink").addEventListener("click",()=>openFollowList("following"));
$("closeFollowList").addEventListener("click",()=>followDialog.close());
followDialog.addEventListener("click",e=>{if(e.target===followDialog)followDialog.close();});
document.addEventListener("click",e=>{if(!e.target.closest(".profile-menu-wrap")){$("profileMenu").hidden=true;$("profileMenuButton").setAttribute("aria-expanded","false");}});
async function init(){
 $("year").textContent=new Date().getFullYear();
 if(!db){$("profileName").textContent="Reader profile unavailable";return;}
 const session=await withTimeout(db.auth.getSession(),"Reader sign-in check",8000).catch(()=>({data:{session:null}}));user=session.data?.session?.user||null;
 if(!uid)uid=user?.id||null;
 if(!uid){$("profileName").textContent="Sign in to view your reader profile";feedback("Sign in to open your profile, or use a reader profile link.");return;}
 if(user?.id===uid){const completion=await withTimeout(db.from("profiles").select("profile_completed").eq("id",uid).maybeSingle(),"Reader onboarding check",6000).catch(()=>({data:null,error:true}));if(!completion.error&&completion.data?.profile_completed!==true){location.replace("profile-settings.html?onboarding=1");return;}}
 const [pr,visibility]=await withTimeout(Promise.all([db.rpc("get_public_reader_profile",{target_user_id:uid}),db.rpc("get_reader_profile_visibility",{target_user_id:uid})]),"Reader profile",12000);
 let base=first(pr.data),feedOnly=false,privacy=first(visibility.data)||{};
 if(!base?.id&&!pr.error){
  const feedProfile=await withTimeout(db.rpc("get_public_reader_feed_profile",{target_user_id:uid}),"Public reader identity",7000).catch(()=>({data:null,error:true}));
  base=first(feedProfile.data);feedOnly=!!base?.id;
  if(feedOnly)privacy={profile_visibility:"public",reading_activity_visibility:"private",favourites_visibility:"private",saved_collections_visibility:"private",favourite_books_visibility:"private",recommendations_visibility:"private",allow_message_requests:false};
 }
 if(!base?.id||(!feedOnly&&visibility.error)){$("profileName").textContent="Profile not found";feedback("This reader profile is unavailable, private, or could not be verified.");return;}
 const card=feedOnly?{data:null}:await withTimeout(db.rpc("get_public_reader_profile_card",{target_user_id:uid}),"Profile details",7000).catch(()=>({data:null}));
 profileData={...base,...(first(card.data)||{})};
 const p=profileData;
 const ownerCheck=await withTimeout(db.rpc("is_community_platform_owner",{target_user:uid}),"Profile badge",5000).catch(()=>({data:false}));if(ownerCheck.data===true){document.body.classList.add("voiceoftaade-founder");$("founderBadge").hidden=false;}
 if(!feedOnly&&privacy.profile_visibility==="private"&&user?.id!==uid){$("profileName").textContent="This profile is private";feedback("This reader has chosen to keep their profile private.");return;}
 $("profileName").textContent=p.display_name||"Voiceoftaade reader";
 const usernameResult=await withTimeout(db.rpc("get_public_reader_usernames",{target_user_ids:[uid]}),"Reader username",5000).catch(()=>({data:null}));const usernameRow=first(usernameResult.data);p.username=usernameRow?.username||p.username||null;
 const handle=String(p.username||p.display_name||"reader").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9_-]+/g,"-").replace(/^-|-$/g,"");
 $("profileHandle").textContent="@"+(handle||"reader");
 $("profileBio").textContent=p.bio||"A reader in the Voiceoftaade community.";
 $("profileAvatar").innerHTML=p.avatar_url?'<img src="'+esc(p.avatar_url)+'" alt="">':esc((p.display_name||"V").slice(0,1).toUpperCase());
 if(p.cover_url){try{const u=new URL(p.cover_url,location.origin);if(["https:","http:"].includes(u.protocol))$("profileCover").style.backgroundImage='linear-gradient(90deg,#092e25aa,#092e2522),url("'+u.href+'")';}catch(_){}}
 $("aboutBio").textContent=p.bio||"This reader has not added an introduction yet.";
 $("aboutLocation").textContent=p.location||"Not shared";
 $("aboutInterests").textContent=p.reading_interests||"Not shared";
 $("aboutSince").textContent=date(p.created_at);
 $("aboutProfession").textContent=p.profession||"Not shared";$("aboutEducation").textContent=p.education||"Not shared";$("aboutCity").textContent=p.city||"Not shared";$("aboutCountry").textContent=p.country||"Not shared";$("aboutGenres").textContent=p.favourite_genres||"Not shared";$("aboutCurrentlyReading").textContent=p.currently_reading||"Not shared";$("aboutQuote").textContent=p.favourite_quote||"Not shared";
 if(p.website_url){let u=p.website_url;if(!/^https?:\/\//i.test(u))u="https://"+u;const a=document.createElement("a");a.href=u;a.target="_blank";a.rel="noopener noreferrer";a.textContent=p.website_url;$("aboutWebsite").replaceChildren(a);}else $("aboutWebsite").textContent="Not shared";
 const [counts,posts,replies,activity,bookItems,readerRecs,subscriptionCounts]=await withTimeout(Promise.all([
  db.rpc("get_reader_follow_counts",{target_user_id:uid}),
  db.from("reader_feed_posts").select("id,title,body,visibility,created_at").eq("author_id",uid).order("created_at",{ascending:false}).limit(40),
  db.from("reader_feed_comments").select("id,body,created_at,reader_feed_posts(title,visibility,author_id)").eq("author_id",uid).order("created_at",{ascending:false}).limit(40),
  db.rpc("get_reader_public_activity",{target_user_id:uid}),
  db.from("reader_profile_books").select("*").eq("user_id",uid).order("created_at",{ascending:false}),
  db.from("reader_profile_recommendations").select("*").eq("user_id",uid).order("created_at",{ascending:false}),
  db.rpc("get_reader_creator_subscription_counts",{target_creator_id:uid})
 ]),"Reader activity and collections",14000).catch(error=>{feedback("Your profile loaded, but some activity is temporarily unavailable: "+error.message);const empty={data:[],error};return [empty,empty,empty,empty,empty,empty];});
 const pubPosts=(posts.data||[]).filter(x=>x.visibility==="public"||user?.id===uid).map(x=>({id:x.id,kind:"Post",text:(x.title?x.title+"\n":"")+x.body,created_at:x.created_at,community:"Voiceoftaade Reading Room"}));
 const pubReplies=(replies.data||[]).filter(x=>{const p=first(x.reader_feed_posts);return p&&(p.visibility==="public"||user?.id===uid);}).map(x=>({id:x.id,kind:"Comment",text:x.body,created_at:x.created_at,community:"Reader conversation"}));
 const contributions=[...pubPosts,...pubReplies].sort((a,b)=>new Date(b.created_at)-new Date(a.created_at));
 $("followersCount").textContent=counts.data?.[0]?.followers||0;$("followingCount").textContent=counts.data?.[0]?.following||0;const sc=first(subscriptionCounts.data)||{};$("subscribersCount").textContent=Number(sc.total_subscribers||0).toLocaleString();$("subscriberBreakdown").textContent=Number(sc.free_subscribers||0)+" free · "+Number(sc.paid_subscribers||0)+" paid";$("postsCount").textContent=pubPosts.length;$("postCountLabel").textContent=pubPosts.length+" posts";
 $("profilePosts").innerHTML=contributions.length?contributions.map(x=>'<article class="profile-post"><div class="post-meta"><span class="post-kind">'+esc(x.kind)+'</span><span>'+esc(x.community||"Public conversation")+'</span><time>'+esc(date(x.created_at))+'</time></div><p>'+esc(x.text)+'</p></article>').join(""):'<div class="profile-empty-card"><span>✦</span><h3>No posts yet</h3><p>When this reader publishes in the Reading Room, their writing will appear here.</p></div>';
 const a=first(activity.data)||{};
 const renderCollection=(id,rows)=>{$(id).innerHTML=Array.isArray(rows)&&rows.length?rows.slice(0,16).map(x=>'<div class="collection-row"><span>▤</span><strong>'+esc(journalNames[x.journal_id]||x.journal_id||"Reading entry")+'</strong><small>'+esc(date(x.created_at||x.last_read_at))+'</small></div>').join(""):'<p class="profile-empty">Nothing shared here yet.</p>';};
 renderCollection("publicFavourites",privacy.favourites_visibility==="private"&&user?.id!==uid?null:a.favourites);
 renderCollection("publicSaved",privacy.saved_collections_visibility==="private"&&user?.id!==uid?null:a.saved);
 const bookRows=bookItems.data||[],favouriteBooksVisible=privacy.favourite_books_visibility!=="private"||user?.id===uid,recommendationsVisible=privacy.recommendations_visibility!=="private"||user?.id===uid;
 const renderBooks=(id,rows)=>{$(id).innerHTML=Array.isArray(rows)&&rows.length?rows.slice(0,20).map(x=>'<div class="collection-row"><span>▤</span><div><strong>'+esc(x.book_title)+'</strong><small>'+esc(x.book_author||"")+'</small>'+(x.note?'<p>'+esc(x.note)+'</p>':"")+(x.book_url?'<a href="'+esc(x.book_url)+'" target="_blank" rel="noopener noreferrer">View book</a>':"")+'</div></div>').join(""):'<p class="profile-empty">Nothing shared here yet.</p>';};
 renderBooks("publicFavouriteBooks",favouriteBooksVisible?bookRows.filter(x=>x.item_type==="favourite"):null);
 renderBooks("publicBookRecommendations",recommendationsVisible?bookRows.filter(x=>x.item_type==="recommendation"):null);
 const readerRows=(readerRecs.data||[]).slice(0,12),readerCards=await withTimeout(Promise.all(readerRows.map(async x=>{const r=await db.rpc("get_public_reader_profile_card",{target_user_id:x.recommended_user_id});const p=first(r.data);return {...x,profile:p};})),"Reader recommendations",8000).catch(()=>[]);
 $("publicReaderRecommendations").innerHTML=readerCards.length?readerCards.filter(x=>x.profile?.id).map(x=>'<div class="collection-row"><span>♧</span><div><strong><a href="profile.html?id='+encodeURIComponent(x.profile.id)+'">'+esc(x.profile.display_name||"Reader")+'</a></strong>'+(x.note?'<p>'+esc(x.note)+'</p>':"")+'</div></div>').join(""):'<p class="profile-empty">No reader recommendations shared yet.</p>';
 const reading=privacy.reading_activity_visibility==="private"&&user?.id!==uid?null:a.reading_activity;
 renderCollection("publicReadingActivity",Array.isArray(reading)?reading.map(x=>({...x,created_at:x.last_read_at, journal_id:x.journal_id+" · "+Math.round(Number(x.progress_percent)||0)+"% read"})):null);
 const milestones=[];const journals=new Set((reading||[]).map(x=>x.journal_id));if(journals.size>=1)milestones.push("First reflection");if(journals.size>=5)milestones.push("Five journeys");if(contributions.length>=1)milestones.push("Community voice");if(contributions.length>=5)milestones.push("Conversation builder");
 $("readerMilestones").innerHTML=milestones.length?milestones.map(x=>'<span class="milestone-pill">✦ '+esc(x)+'</span>').join(""):'<p class="profile-empty">Milestones will appear as this reader participates.</p>';
 bindProfileActions(privacy);
 if(user?.id===uid){$("insightsTab").hidden=false;await loadProfileInsights(pubPosts);}
}
async function loadProfileInsights(posts){
 const root=$("profileInsights");if(!root)return;const list=(posts||[]).slice(0,20);
 if(!list.length){root.innerHTML='<div class="profile-empty-card"><span>✦</span><h3>Your publishing story starts here</h3><p>When you publish posts in the Reading Room, impressions, unique viewers, referrals and link clicks will be collected here.</p></div>';return;}
 root.innerHTML='<p class="profile-empty">Gathering performance for your recent posts…</p>';
 const rows=await Promise.all(list.map(async post=>{const r=await db.rpc("get_reader_feed_post_analytics",{target_post_id:post.id});return{post,analytics:!r.error&&Array.isArray(r.data)?r.data[0]:null};}));
 const totals=rows.reduce((a,x)=>{const v=x.analytics||{};a.impressions+=Number(v.total_impressions||0);a.viewers+=Number(v.unique_viewers||0);a.clicks+=Number(v.outbound_clicks||0);a.shares+=Number(v.shares||0);return a;},{impressions:0,viewers:0,clicks:0,shares:0});
 root.innerHTML='<div class="profile-insights-kpis"><article><span>Total impressions</span><strong>'+totals.impressions.toLocaleString()+'</strong></article><article><span>Reach · unique viewers</span><strong>'+totals.viewers.toLocaleString()+'</strong></article><article><span>Link clicks</span><strong>'+totals.clicks.toLocaleString()+'</strong></article><article><span>Shares</span><strong>'+totals.shares.toLocaleString()+'</strong></article></div><div class="profile-insights-table"><div class="profile-insights-table-head"><strong>Recent posts</strong><span>Last 20 published posts</span></div>'+rows.map(x=>{const a=x.analytics||{};return '<article class="profile-insight-row"><div><strong>'+esc(x.post.title||String(x.post.body||"").slice(0,76)||"Untitled post")+'</strong><small>'+esc(date(x.post.created_at))+'</small></div><span><b>'+Number(a.total_impressions||0).toLocaleString()+'</b><small>impressions</small></span><span><b>'+Number(a.unique_viewers||0).toLocaleString()+'</b><small>viewers</small></span><span><b>'+Number(a.outbound_clicks||0).toLocaleString()+'</b><small>clicks</small></span><span><b>'+Number(a.shares||0).toLocaleString()+'</b><small>shares</small></span></article>';}).join("")+'</div><p class="profile-insights-note">Impressions are counted when at least half of a post is visible for one second. Totals cover the 20 most recent posts. Referral information may be limited by privacy controls in other apps and browsers.</p>';
}
async function openFollowList(direction){
  const title=direction==="followers"?"Followers":"Following";
  $("followListTitle").textContent=title;
  followListItems.innerHTML='<p class="profile-empty">Loading readers…</p>';
  if(!followDialog.open)followDialog.showModal();
  let result;try{result=await withTimeout(db.rpc("get_public_reader_follow_list",{target_user_id:uid,list_type:direction}),"Reader connections",10000);}catch(e){followListItems.innerHTML='<p class="profile-empty">This list is taking too long to respond. Please close it and try again.</p>';return;}const {data,error}=result;
  if(error){followListItems.innerHTML='<p class="profile-empty">This list could not be loaded. '+esc(error.message)+'</p>';return;}
  const rows=Array.isArray(data)?data:[];
  if(!rows.length){followListItems.innerHTML='<div class="profile-empty-card"><span>♧</span><h3>No '+title.toLowerCase()+' to show</h3><p>Reader connections will appear here when available.</p></div>';return;}
  followListItems.innerHTML=rows.map(reader=>{
    const initial=esc((reader.display_name||"V").trim().slice(0,1).toUpperCase());
    const avatar=reader.avatar_url?'<img src="'+esc(reader.avatar_url)+'" alt="">':initial;
    return '<a class="follow-list-reader" href="profile.html?id='+encodeURIComponent(reader.id)+'"><span class="follow-list-avatar">'+avatar+'</span><span class="follow-list-reader-copy"><strong>'+esc(reader.display_name||"Voiceoftaade reader")+'</strong><small>View reader profile</small></span><span class="follow-list-arrow" aria-hidden="true">↗</span></a>';
  }).join("");
}
async function bindProfileActions(privacy){
 const own=user?.id===uid;
 if(own){$("editProfileMenu").hidden=false;$("settingsMenu").hidden=false;}
 else{
  $("reportProfileButton").hidden=false;$("blockProfileButton").hidden=false;
  if(user&&privacy.allow_message_requests!==false){$("messageRequestButton").hidden=false;$("messageRequestButton").onclick=requestMessage;}
 }
 if(!own){
  $("subscribeButton").hidden=false;
  if(user){const existing=await db.from("reader_creator_subscriptions").select("tier,status").eq("creator_id",uid).eq("subscriber_id",user.id).maybeSingle();let subscription=existing.data?.status==="active"?existing.data:null;const button=$("subscribeButton");const paint=()=>{button.textContent=subscription?(subscription.tier==="paid"?"Paid subscriber":"Subscribed · Free"):"Subscribe free";button.classList.toggle("is-subscribed",!!subscription);};paint();button.onclick=async()=>{if(subscription){if(subscription.tier==="paid"){feedback("Paid supporter access is managed through its payment terms.");return;}button.disabled=true;const r=await db.from("reader_creator_subscriptions").delete().eq("creator_id",uid).eq("subscriber_id",user.id).eq("tier","free");button.disabled=false;if(r.error){feedback(r.error.message);return;}subscription=null;paint();feedback("You have unsubscribed from this creator.");}else{button.disabled=true;const r=await db.from("reader_creator_subscriptions").insert({creator_id:uid,subscriber_id:user.id,tier:"free",status:"active"});button.disabled=false;if(r.error){feedback(r.error.message);return;}subscription={tier:"free",status:"active"};paint();feedback("You are now a free subscriber.");$("subscribersCount").textContent=String(Number($("subscribersCount").textContent||0)+1);const parts=$("subscriberBreakdown").textContent.match(/(\d+) free · (\d+) paid/);$("subscriberBreakdown").textContent=(Number(parts?.[1]||0)+1)+" free · "+Number(parts?.[2]||0)+" paid";}};}
  else{$("subscribeButton").textContent="Sign in to subscribe";$("subscribeButton").onclick=()=>location.href="account.html";}
  $("followButton").hidden=false;
  if(user){const f=await db.from("reader_follows").select("follower_id").eq("follower_id",user.id).eq("followed_id",uid).maybeSingle();following=!!f.data;$("followButton").textContent=following?"Following":"Follow";$("followButton").onclick=toggleFollow;}
  else{$("followButton").textContent="Sign in to follow";$("followButton").onclick=()=>location.href="account.html";}
 }
 $("shareProfileButton").onclick=shareProfile;
 $("reportProfileButton").onclick=reportProfile;
 $("blockProfileButton").onclick=blockProfile;
}
async function requestMessage(){if(!user){location.href="account.html";return;}const r=await db.rpc("request_reader_message",{target_user_id:uid,initial_message:null});if(r.error){feedback(r.error.message);return;}feedback("Message request sent. You can chat when this reader accepts.");$("messageRequestButton").disabled=true;$("messageRequestButton").textContent="Request sent";}
async function toggleFollow(){if(!user){location.href="account.html";return;}const r=following?await db.from("reader_follows").delete().eq("follower_id",user.id).eq("followed_id",uid):await db.from("reader_follows").insert({follower_id:user.id,followed_id:uid});if(r.error){feedback(r.error.message);return;}following=!following;$("followButton").textContent=following?"Following":"Follow";$("followersCount").textContent=Math.max(0,Number($("followersCount").textContent)+(following?1:-1));}
async function shareProfile(){const url=location.href;try{if(navigator.share)await navigator.share({title:$("profileName").textContent,url});else{await navigator.clipboard.writeText(url);feedback("Profile link copied.");}}catch(e){if(e.name!=="AbortError")feedback("Could not share this profile.");}}
async function reportProfile(){if(!user){location.href="account.html";return;}const reason=prompt("Why are you reporting this reader?");if(!reason||reason.trim().length<5)return;const r=await db.from("reader_safety_reports").insert({reporter_id:user.id,reported_user_id:uid,reason:reason.trim()});feedback(r.error?r.error.message:"Report sent to the Voiceoftaade moderation team.");}
async function blockProfile(){if(!user){location.href="account.html";return;}if(!confirm("Block this reader? Their posts will be hidden from supported community feeds."))return;const r=await db.from("reader_blocks").insert({blocker_id:user.id,blocked_id:uid});feedback(r.error?r.error.message:"Reader blocked.");}
init().catch(e=>{console.error("Voiceoftaade reader profile error:",e);showProfileError(e);});
})();