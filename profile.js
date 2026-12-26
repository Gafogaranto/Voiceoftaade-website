(()=>{"use strict";
const $=id=>document.getElementById(id),db=window.supabase?.createClient("https://qnnmbngxunmjerpeoxrr.supabase.co","sb_publishable_S2_edmXWLvlB4P5Pyr-hDg_JLnP0F67"),esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])),first=v=>Array.isArray(v)?v[0]:v,date=v=>v?new Date(v).toLocaleDateString(undefined,{year:"numeric",month:"long",day:"numeric"}):"—";let uid=new URLSearchParams(location.search).get("id");
let user=null,following=false,profileData=null,profilePostsCache=[],readerRecommendationsCache=[];
const journalNames={"chapter-0":"Perspective","chapter-1":"Stillness","chapter-2":"Discipline","chapter-3":"Wisdom Over Noise","chapter-4":"Time","chapter-5":"Love Without Losing Yourself","chapter-6":"Marriage","chapter-7":"Boundaries","chapter-8":"Loyalty","chapter-9":"Forgiveness","chapter-10":"Laziness and Spiritual Disconnection","chapter-11":"Fear","chapter-12":"Dream","chapter-13":"Failure","chapter-14":"Humility","chapter-15":"Likes and Validation","chapter-16":"Faking and Authenticity","chapter-17":"The Soft Life","chapter-18":"The Hustle","chapter-19":"Mental Peace"};
function feedback(s){$("profileFeedback").textContent=s;}
function withTimeout(promise,label,ms=12000){let timer;return Promise.race([Promise.resolve(promise),new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error(label+" timed out. Please check your connection and try again.")),ms);})]).finally(()=>clearTimeout(timer));}
function showProfileError(error){const message=error?.message||"A connection problem interrupted this profile."; $("profileName").textContent="Reader profile unavailable";feedback(message+" You can retry now.");$("profilePosts").innerHTML='<div class="profile-empty-card"><span>↻</span><h3>We could not load this profile.</h3><p>Your reader data has not been changed. Try the connection again.</p><button type="button" id="retryReaderProfile">Try again</button></div>';$("retryReaderProfile")?.addEventListener("click",()=>location.reload());["publicFavouriteBooks","publicFavourites","publicSaved","publicBookRecommendations","publicReaderRecommendations","publicReadingActivity"].forEach(id=>{const node=$(id);if(node)node.innerHTML='<p class="profile-empty">This section could not be loaded. Refresh to retry.</p>';});}
function tab(name){document.querySelectorAll("[data-profile-tab]").forEach(b=>b.classList.toggle("active",b.dataset.profileTab===name));document.querySelectorAll("[data-profile-panel]").forEach(p=>{p.hidden=p.dataset.profilePanel!==name;p.classList.toggle("active",!p.hidden);});}
document.querySelectorAll("[data-profile-tab]").forEach(b=>b.addEventListener("click",()=>tab(b.dataset.profileTab)));
const creatorStatsDialog=$("creatorStatsDialog"),recommendationsDialog=$("recommendationsDialog");
document.querySelectorAll("[data-close-profile-dialog]").forEach(button=>button.addEventListener("click",()=>$(button.dataset.closeProfileDialog).close()));
creatorStatsDialog.addEventListener("click",e=>{if(e.target===creatorStatsDialog)creatorStatsDialog.close();});
recommendationsDialog.addEventListener("click",e=>{if(e.target===recommendationsDialog)recommendationsDialog.close();});
$("creatorStatsFeature").addEventListener("click",async()=>{if(user?.id!==uid)return;if(!creatorStatsDialog.open)creatorStatsDialog.showModal();await loadProfileInsights(profilePostsCache);});
$("profileRecommendationsFeature").addEventListener("click",async()=>{if(!recommendationsDialog.open)recommendationsDialog.showModal();await loadProfileRecommendations();});
$("profileMenuButton").addEventListener("click",()=>{const m=$("profileMenu");m.hidden=!m.hidden;$("profileMenuButton").setAttribute("aria-expanded",String(!m.hidden));});
const followDialog=$("followListDialog"),followListItems=$("followListItems");
$("followersLink").addEventListener("click",()=>openFollowList("followers"));
$("followingLink").addEventListener("click",()=>openFollowList("following"));
$("closeFollowList").addEventListener("click",()=>followDialog.close());
followDialog.addEventListener("click",e=>{if(e.target===followDialog)followDialog.close();});
document.addEventListener("click",e=>{if(!e.target.closest(".profile-menu-wrap")){$("profileMenu").hidden=true;$("profileMenuButton").setAttribute("aria-expanded","false");}});
const signOutProfileButton=$("signOutProfileButton");
if(signOutProfileButton)signOutProfileButton.addEventListener("click",async()=>{
 if(!db)return;
 signOutProfileButton.disabled=true;signOutProfileButton.textContent="Signing out…";
 const result=await db.auth.signOut({scope:"local"});
 if(result.error){signOutProfileButton.disabled=false;signOutProfileButton.textContent="Sign out";feedback("Sign out could not be completed. Please try again.");return;}
 location.href="account.html";
});
async function init(){
 $("year").textContent=new Date().getFullYear();
 if(!db){$("profileName").textContent="Reader profile unavailable";return;}
 const session=await withTimeout(db.auth.getSession(),"Reader sign-in check",8000).catch(()=>({data:{session:null}}));user=session.data?.session?.user||null;
 if(!uid)uid=user?.id||null;
 if(!uid){$("profileName").textContent="Sign in to view your reader profile";feedback("Sign in to open your profile, or use a reader profile link.");return;}
 if(user?.id===uid&&signOutProfileButton)signOutProfileButton.hidden=false;
 if(user?.id===uid){const completion=await withTimeout(db.from("profiles").select("profile_completed,city,country_code,region,local_government_area").eq("id",uid).maybeSingle(),"Reader onboarding check",6000).catch(()=>({data:null,error:true}));const data=completion.data||{};const locationIncomplete=!data.country_code||!data.region||!data.city||(data.country_code==="NG"&&!data.local_government_area);if(!completion.error&&(data.profile_completed!==true||locationIncomplete)){location.replace("profile-settings.html?onboarding=1");return;}}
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
 /* The current Substack-style profile layout has no legacy About detail nodes.
    Keep this section optional so a layout refresh cannot abort the entire profile render. */
 const setOptionalText=(id,value)=>{const node=$(id);if(node)node.textContent=value;};
 setOptionalText("aboutBio",p.bio||"This reader has not added an introduction yet.");
 setOptionalText("aboutLocation",p.location||"Not shared");
 setOptionalText("aboutInterests",p.reading_interests||"Not shared");
 setOptionalText("aboutSince",date(p.created_at));
 setOptionalText("aboutProfession",p.profession||"Not shared");
 setOptionalText("aboutEducation",p.education||"Not shared");
 setOptionalText("aboutCity",p.city||"Not shared");
 setOptionalText("aboutCountry",p.country||"Not shared");
 setOptionalText("aboutGenres",p.favourite_genres||"Not shared");
 setOptionalText("aboutCurrentlyReading",p.currently_reading||"Not shared");
 setOptionalText("aboutQuote",p.favourite_quote||"Not shared");
 const aboutWebsite=$("aboutWebsite");
 if(aboutWebsite){
  if(p.website_url){let u=p.website_url;if(!/^https?:\/\//i.test(u))u="https://"+u;const a=document.createElement("a");a.href=u;a.target="_blank";a.rel="noopener noreferrer";a.textContent=p.website_url;aboutWebsite.replaceChildren(a);}
  else aboutWebsite.textContent="Not shared";
 }
 const [counts,posts,replies,likes,readerRecs,subscriptionCounts]=await withTimeout(Promise.all([
  db.rpc("get_reader_follow_counts",{target_user_id:uid}),
  db.from("reader_feed_posts").select("id,title,body,visibility,created_at,post_type,image_path,caption").eq("author_id",uid).order("created_at",{ascending:false}).limit(40),
  db.from("reader_feed_comments").select("id,body,created_at,reader_feed_posts(id,title,visibility,author_id)").eq("author_id",uid).order("created_at",{ascending:false}).limit(40),
  db.from("reader_feed_likes").select("post_id,created_at,reader_feed_posts!inner(id,title,body,visibility,author_id,post_type,image_path,caption)").eq("user_id",uid).order("created_at",{ascending:false}).limit(40),
  db.from("reader_profile_recommendations").select("id,recommended_user_id,note,created_at").eq("user_id",uid).order("created_at",{ascending:false}).limit(20),
  db.rpc("get_reader_creator_subscription_counts",{target_creator_id:uid})
 ]),"Reader profile and publishing",14000).catch(error=>{
  feedback("Some profile sections are temporarily unavailable: "+error.message);
  const empty={data:[],error};
  return [empty,empty,empty,empty,empty,empty];
 });
 const pubPosts=(posts.data||[]).map(x=>({...x,id:x.id,kind:"Post",text:(x.title?x.title+"\n":"")+x.body,created_at:x.created_at,community:"Voiceoftaade Home"}));
 const pubReplies=(replies.data||[]).filter(x=>!!first(x.reader_feed_posts)).map(x=>({id:x.id,kind:"Reply",text:x.body,created_at:x.created_at,community:"Reader conversation",parent:first(x.reader_feed_posts)}));
 const likedPosts=(likes.data||[]).map(x=>({...first(x.reader_feed_posts),liked_at:x.created_at})).filter(post=>!!post?.id);
 const imagePosts=[...new Map([...pubPosts,...likedPosts].filter(post=>post.image_path).map(post=>[post.id,post])).values()];
 await Promise.all(imagePosts.map(async post=>{
  const image=await db.storage.from("reader-feed-images").createSignedUrl(post.image_path,3600);
  post.image_url=image.error?null:image.data?.signedUrl||null;
 }));
 profilePostsCache=pubPosts;
 readerRecommendationsCache=readerRecs.data||[];
 const followerTotal=Number(counts.data?.[0]?.followers||0),followingTotal=Number(counts.data?.[0]?.following||0),sc=first(subscriptionCounts.data)||{},subscriberTotal=Number(sc.total_subscribers||0);
 $("followersCount").textContent=followerTotal;
 $("followingCount").textContent=followingTotal;
 $("subscribersCount").textContent=subscriberTotal.toLocaleString();
 $("postsCount").textContent=pubPosts.length;
 $("postCountLabel").textContent=pubPosts.length+" posts";
 $("replyCountLabel").textContent=pubReplies.length+" replies";
 $("likeCountLabel").textContent=likedPosts.length+" liked posts";
 $("profileCreatorStatsMeta").textContent=subscriberTotal.toLocaleString()+" subscribers · "+followerTotal.toLocaleString()+" followers · "+pubPosts.length.toLocaleString()+" posts";
 $("profileRecommendationsMeta").textContent=readerRecommendationsCache.length.toLocaleString()+" recommended writers · "+(user?.id===uid?"your subscribed channels":"creator recommendations");
 const postHref=id=>"community.html?post="+encodeURIComponent(id)+"#post-"+encodeURIComponent(id);
 const renderTimelineItem=(item,kind)=>{
  const isPost=kind==="Post"||kind==="Liked post";
  const originalId=isPost?item.id:item.parent?.id;
  const image=isPost&&item.image_url?'<figure class="profile-post-media"><img src="'+esc(item.image_url)+'" alt="'+esc(item.caption||item.title||"Reader image")+'" loading="lazy"><figcaption>'+(item.title?'<strong>'+esc(item.title)+'</strong>':"")+(item.caption||item.body?'<p>'+esc(item.caption||item.body)+'</p>':"")+'</figcaption></figure>':"";
  const body=isPost?(item.image_url?"":(item.title?item.title+"\n":"")+String(item.body||"")):String(item.text||item.body||"");
  const text=body?'<p>'+esc(body)+'</p>':"";
  const metaDate=kind==="Liked post"?(item.liked_at||item.created_at):item.created_at;
  const originalLink=originalId?'<span class="profile-post-original-link">Open original post <span aria-hidden="true">↗</span></span>':"";
  return '<article class="profile-post '+(image?"profile-post-has-image":"")+'"'+(originalId?' role="link" tabindex="0" data-original-post="'+esc(originalId)+'" aria-label="Open original post"':'')+'><div class="post-meta"><span class="post-kind">'+esc(kind)+'</span><span>'+esc(item.community||"Voiceoftaade Home")+'</span><time>'+esc(date(metaDate))+'</time></div>'+image+(!image?text:"")+originalLink+'</article>';
 };
 const openOriginalProfilePost=event=>{
  const card=event.target.closest(".profile-post[data-original-post]");
  if(!card)return;
  if(event.type==="keydown"&&!["Enter"," "].includes(event.key))return;
  if(event.type==="keydown")event.preventDefault();
  location.href=postHref(card.dataset.originalPost);
 };
 ["profilePosts","profileReplies","profileLikes"].forEach(id=>{
  const root=$(id);
  if(root){root.addEventListener("click",openOriginalProfilePost);root.addEventListener("keydown",openOriginalProfilePost);}
 });
 const openOriginalProfilePost=event=>{
  const card=event.target.closest(".profile-post[data-original-post]");
  if(!card)return;
  if(event.type==="keydown"&&!["Enter"," "].includes(event.key))return;
  if(event.type==="keydown")event.preventDefault();
  location.href=postHref(card.dataset.originalPost);
 };
 ["profilePosts","profileReplies","profileLikes"].forEach(id=>{
  const root=$(id);
  if(root){root.addEventListener("click",openOriginalProfilePost);root.addEventListener("keydown",openOriginalProfilePost);}
 });
 $("profilePosts").innerHTML=pubPosts.length?pubPosts.map(post=>renderTimelineItem(post,"Post")).join(""):'<div class="profile-empty-card"><span>V</span><h3>No posts yet</h3><p>When this reader publishes, their writing will appear here.</p></div>';
 $("profileReplies").innerHTML=pubReplies.length?pubReplies.map(reply=>renderTimelineItem(reply,"Reply")).join(""):'<div class="profile-empty-card"><span>↩</span><h3>No replies yet</h3><p>Thoughtful responses from this reader will appear here.</p></div>';
 $("profileLikes").innerHTML=likedPosts.length?likedPosts.map(post=>renderTimelineItem(post,"Liked post")).join(""):'<div class="profile-empty-card"><span>♡</span><h3>No liked posts to show</h3><p>Posts this reader likes and is allowed to view will appear here.</p></div>';
 bindProfileActions(privacy);
 if(user?.id&&user.id!==uid)db.rpc("track_reader_profile_view",{target_profile_id:uid}).then(r=>{if(r.error)console.warn("Profile view was not recorded:",r.error.message);}).catch(()=>{});
 
}
async function loadProfileInsights(posts){
 const root=$("profileInsights");if(!root)return;
 const list=(posts||[]).slice(0,20);
 root.innerHTML='<p class="profile-empty">Gathering your creator statistics…</p>';
 const [profileResult,rows]=await Promise.all([
  db.rpc("get_reader_profile_insights",{target_profile_id:uid}),
  Promise.all(list.map(async post=>{
   const [analytics,conversions]=await Promise.all([
    db.rpc("get_reader_feed_post_analytics",{target_post_id:post.id}),
    db.rpc("get_reader_feed_post_subscription_attribution",{target_post_id:post.id})
   ]);
   return {post,analytics:!analytics.error&&Array.isArray(analytics.data)?analytics.data[0]:null,newSubscribers:conversions.error?0:Number(conversions.data||0)};
  }))
 ]);
 const profileStats=profileResult.error?{}:(profileResult.data||{});
 const totals=rows.reduce((a,x)=>{const v=x.analytics||{};a.impressions+=Number(v.total_impressions||0);a.viewers+=Number(v.unique_viewers||0);a.clicks+=Number(v.outbound_clicks||0);a.shares+=Number(v.shares||0);a.newSubscribers+=Number(x.newSubscribers||0);return a;},{impressions:0,viewers:0,clicks:0,shares:0,newSubscribers:0});
 const viewerRows=Array.isArray(profileStats.recent_viewers)?profileStats.recent_viewers:[];
 const subscriberRows=Array.isArray(profileStats.subscribers)?profileStats.subscribers:[];
 const fmtDate=v=>v?new Date(v).toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"}):"—";
 const people=(items,kind)=>items.length?items.map(x=>{
  const name=esc(x.display_name||"Reader"),avatar=x.avatar_url?'<img src="'+esc(x.avatar_url)+'" alt="">':esc(name.slice(0,1).toUpperCase());
  const meta=kind==="viewer"?'Viewed '+esc(fmtDate(x.last_viewed_at))+' · '+Number(x.views_30d||0)+' visits':'<span class="creator-tier">'+esc(x.tier||"free")+'</span> subscriber since '+esc(fmtDate(x.since));
  return '<a class="creator-person-row" href="profile.html?id='+encodeURIComponent(x.id)+'"><span class="creator-person-avatar">'+avatar+'</span><span class="creator-person-copy"><strong>'+name+'</strong><small>'+meta+'</small></span><span aria-hidden="true">↗</span></a>';
 }).join(""):'<p class="profile-empty">No '+(kind==="viewer"?"identified profile viewers":"active subscribers")+' to show yet.</p>';
 root.innerHTML='<section class="creator-stats-block"><div class="creator-stats-heading"><div><span class="social-eyebrow">PROFILE PERFORMANCE</span><h3>Profile views</h3></div><span class="subtle-count">Last 30 days</span></div><div class="profile-insights-kpis"><article><span>Profile views</span><strong>'+Number(profileStats.profile_views_30d||0).toLocaleString()+'</strong></article><article><span>Identified viewers</span><strong>'+Number(profileStats.unique_viewers_30d||0).toLocaleString()+'</strong></article></div><p class="profile-insights-note">Only signed-in readers who have enabled profile-visit sharing appear by name. Readers who keep that setting off are not listed.</p><div class="creator-people-list">'+people(viewerRows,"viewer")+'</div></section><section class="creator-stats-block"><div class="creator-stats-heading"><div><span class="social-eyebrow">YOUR COMMUNITY</span><h3>Subscribers</h3></div><span class="subtle-count">'+(Number(profileStats.free_subscribers||0)+Number(profileStats.paid_subscribers||0)).toLocaleString()+' total</span></div><div class="profile-insights-kpis"><article><span>Free subscribers</span><strong>'+Number(profileStats.free_subscribers||0).toLocaleString()+'</strong></article><article><span>Paid subscribers</span><strong>'+Number(profileStats.paid_subscribers||0).toLocaleString()+'</strong></article></div><div class="creator-people-list">'+people(subscriberRows,"subscriber")+'</div><p class="profile-insights-note">Subscriber tiers and identities are private to you and the subscriber concerned. Paid checkout is not enabled.</p></section><section class="creator-stats-block"><div class="creator-stats-heading"><div><span class="social-eyebrow">PUBLISHING PERFORMANCE</span><h3>Post insights</h3></div><span class="subtle-count">Last 20 published posts</span></div><div class="profile-insights-kpis"><article><span>Total impressions</span><strong>'+totals.impressions.toLocaleString()+'</strong></article><article><span>Post reach · unique viewers</span><strong>'+totals.viewers.toLocaleString()+'</strong></article><article><span>Link clicks</span><strong>'+totals.clicks.toLocaleString()+'</strong></article><article><span>Shares</span><strong>'+totals.shares.toLocaleString()+'</strong></article></div><div class="profile-insights-table"><div class="profile-insights-table-head"><strong>Recent posts</strong><span>Last 20 published posts</span></div>'+rows.map(x=>{const a=x.analytics||{};return '<article class="profile-insight-row"><div><strong>'+esc(x.post.title||String(x.post.body||"").slice(0,76)||"Untitled post")+'</strong><small>'+esc(date(x.post.created_at))+'</small></div><span><b>'+Number(a.total_impressions||0).toLocaleString()+'</b><small>impressions</small></span><span><b>'+Number(a.unique_viewers||0).toLocaleString()+'</b><small>viewers</small></span><span><b>'+Number(a.outbound_clicks||0).toLocaleString()+'</b><small>clicks</small></span><span><b>'+Number(a.shares||0).toLocaleString()+'</b><small>shares</small></span></article>';}).join("")+'</div><p class="profile-insights-note">Impressions are counted when at least half of a post is visible for one second. Referral information may be limited by privacy controls in other apps and browsers.</p></section>';
}
async function openFollowList(direction){
  const title=direction==="followers"?"Followers":"Following";
  $("followListTitle").textContent=title;
  followListItems.innerHTML='<p class="profile-empty">Loading readers…</p>';
  if(!followDialog.open)followDialog.showModal();
  let result;
  try{
    result=await withTimeout(db.rpc("get_public_reader_follow_list",{target_user_id:uid,list_type:direction}),"Reader connections",10000);
  }catch(e){
    followListItems.innerHTML='<p class="profile-empty">This list is taking too long to respond. Please close it and try again.</p>';
    return;
  }
  const {data,error}=result;
  if(error){
    followListItems.innerHTML='<p class="profile-empty">This list could not be loaded. '+esc(error.message)+'</p>';
    return;
  }
  const rows=Array.isArray(data)?data:[];
  if(!rows.length){
    followListItems.innerHTML='<div class="profile-empty-card"><span>♧</span><h3>No '+title.toLowerCase()+' to show</h3><p>Reader connections will appear here when available.</p></div>';
    return;
  }
  const privateCount=rows.filter(reader=>reader.profile_visible===false||!reader.id).length;
  followListItems.innerHTML=rows.map(reader=>{
    const visible=reader.profile_visible!==false&&!!reader.id;
    if(!visible){
      return '<div class="follow-list-reader follow-list-reader-private" aria-label="Private reader"><span class="follow-list-avatar" aria-hidden="true">R</span><span class="follow-list-reader-copy"><strong>Private reader</strong><small>This reader limits profile visibility</small></span><span class="follow-list-arrow" aria-hidden="true">•</span></div>';
    }
    const initial=esc((reader.display_name||"V").trim().slice(0,1).toUpperCase());
    const avatar=reader.avatar_url?'<img src="'+esc(reader.avatar_url)+'" alt="">':initial;
    return '<a class="follow-list-reader" href="profile.html?id='+encodeURIComponent(reader.id)+'"><span class="follow-list-avatar">'+avatar+'</span><span class="follow-list-reader-copy"><strong>'+esc(reader.display_name||"Voiceoftaade reader")+'</strong><small>View reader profile</small></span><span class="follow-list-arrow" aria-hidden="true">↗</span></a>';
  }).join("")+(privateCount?'<p class="follow-list-privacy-note">'+rows.length+' connections are included. '+privateCount+' reader'+(privateCount===1?"":"s")+' limit their profile details.</p>':"");
}
async function bindProfileActions(privacy){
 const own=!!user&&user.id===uid;
 $("editProfileAction").hidden=true;
 $("shareProfileAction").hidden=false;
 $("settingsMenu").hidden=!own;
 $("creatorStatsFeature").hidden=!own;
 if(own){
  $("followButton").hidden=true;
  $("messageRequestButton").hidden=true;
 }else{
  $("reportProfileButton").hidden=false;
  $("blockProfileButton").hidden=false;
  if(user&&privacy.allow_message_requests!==false){$("messageRequestButton").hidden=false;$("messageRequestButton").onclick=requestMessage;}
  $("followButton").hidden=false;
  if(user){
   const f=await db.from("reader_follows").select("follower_id").eq("follower_id",user.id).eq("followed_id",uid).maybeSingle();
   following=!!f.data;
   $("followButton").textContent=following?"Following":"Follow";
   $("followButton").onclick=toggleFollow;
  }else{
   $("followButton").textContent="Sign in to follow";
   $("followButton").onclick=()=>location.href="account.html";
  }
 }
 $("shareProfileButton").onclick=shareProfile;
 $("shareProfileAction").onclick=shareProfile;
 $("reportProfileButton").onclick=reportProfile;
 $("blockProfileButton").onclick=blockProfile;
}
async function loadProfileRecommendations(){
 const recommended=$("recommendedWritersList"),subscriptions=$("creatorSubscriptionsList");
 if(!recommended||!subscriptions)return;
 recommended.innerHTML='<p class="profile-empty">Loading recommended writers…</p>';
 subscriptions.innerHTML='<p class="profile-empty">Loading subscriptions…</p>';
 const own=user?.id===uid;
 const writerCards=await withTimeout(Promise.all(readerRecommendationsCache.map(async item=>{
  const result=await db.rpc("get_public_reader_profile_card",{target_user_id:item.recommended_user_id});
  return {...item,profile:first(result.data)};
 })),"Recommended writers",9000).catch(()=>[]);
 const visibleWriters=writerCards.filter(item=>item.profile?.id);
 $("recommendedWritersCount").textContent=visibleWriters.length;
 recommended.innerHTML=visibleWriters.length?visibleWriters.map(item=>{
  const p=item.profile,avatar=p.avatar_url?'<img src="'+esc(p.avatar_url)+'" alt="">':esc((p.display_name||"R").slice(0,1).toUpperCase());
  return '<a class="profile-overlay-reader" href="profile.html?id='+encodeURIComponent(p.id)+'"><span class="profile-overlay-avatar">'+avatar+'</span><span><strong>'+esc(p.display_name||"Voiceoftaade reader")+'</strong><small>'+esc(item.note||p.bio||"Recommended writer")+'</small></span><span aria-hidden="true">↗</span></a>';
 }).join(""):'<p class="profile-empty">No writer recommendations have been added yet.</p>';
 if(!own){
  $("creatorSubscriptionsCount").textContent="Private";
  subscriptions.innerHTML='<p class="profile-empty">This reader has not made their subscriptions public.</p>';
  return;
 }
 const result=await db.from("reader_creator_subscriptions").select("creator_id,tier,created_at").eq("subscriber_id",user.id).eq("status","active").order("created_at",{ascending:false}).limit(100);
 if(result.error){
  subscriptions.innerHTML='<p class="profile-empty">Subscriptions could not be loaded: '+esc(result.error.message)+'</p>';
  return;
 }
 const cards=await withTimeout(Promise.all((result.data||[]).map(async item=>{
  const profileResult=await db.rpc("get_public_reader_profile_card",{target_user_id:item.creator_id});
  return {...item,profile:first(profileResult.data)};
 })),"Creator subscriptions",9000).catch(()=>[]);
 const visible=cards.filter(item=>item.profile?.id);
 $("creatorSubscriptionsCount").textContent=visible.length;
 subscriptions.innerHTML=visible.length?visible.map(item=>{
  const p=item.profile,avatar=p.avatar_url?'<img src="'+esc(p.avatar_url)+'" alt="">':esc((p.display_name||"R").slice(0,1).toUpperCase());
  return '<a class="profile-overlay-reader" href="profile.html?id='+encodeURIComponent(p.id)+'"><span class="profile-overlay-avatar">'+avatar+'</span><span><strong>'+esc(p.display_name||"Voiceoftaade reader")+'</strong><small>'+esc(item.tier==="paid"?"Paid subscription":"Free subscription")+'</small></span><span aria-hidden="true">↗</span></a>';
 }).join(""):'<p class="profile-empty">You have not subscribed to any creators yet.</p>';
}
async function requestMessage(){if(!user){location.href="account.html";return;}const r=await db.rpc("request_reader_message",{target_user_id:uid,initial_message:null});if(r.error){feedback(r.error.message);return;}feedback("Message request sent. You can chat when this reader accepts.");$("messageRequestButton").disabled=true;$("messageRequestButton").textContent="Request sent";}
async function toggleFollow(){
 if(!user){location.href="account.html";return;}
 const button=$("followButton");if(button.disabled)return;
 const previous=following;button.disabled=true;
 try{
  const result=await db.rpc("set_reader_follow",{target_user_id:uid,should_follow:!following});
  if(result.error)throw result.error;
  following=result.data===true;
  button.textContent=following?"Following":"Follow";
  if(previous!==following)$("followersCount").textContent=Math.max(0,Number($("followersCount").textContent)+(following?1:-1));
  feedback(following?"You are now following this reader.":"You have unfollowed this reader.");
 }catch(error){feedback(error.message||"Your follow setting could not be updated.");}
 finally{button.disabled=false;}
}
async function shareProfile(){const url=location.href;try{if(navigator.share)await navigator.share({title:$("profileName").textContent+" · Voiceoftaade",text:"Discover "+$("profileName").textContent+" on Voiceoftaade and follow their reader updates.",url});else{await navigator.clipboard.writeText(url);feedback("Profile link copied.");}}catch(e){if(e.name!=="AbortError")feedback("Could not share this profile.");}}
async function reportProfile(){if(!user){location.href="account.html";return;}const reason=prompt("Why are you reporting this reader?");if(!reason||reason.trim().length<5)return;const r=await db.from("reader_safety_reports").insert({reporter_id:user.id,reported_user_id:uid,reason:reason.trim()});feedback(r.error?r.error.message:"Report sent to the Voiceoftaade moderation team.");}
async function blockProfile(){if(!user){location.href="account.html";return;}if(!confirm("Block this reader? Their posts will be hidden from supported community feeds."))return;const r=await db.from("reader_blocks").insert({blocker_id:user.id,blocked_id:uid});feedback(r.error?r.error.message:"Reader blocked.");}
init().catch(e=>{console.error("Voiceoftaade reader profile error:",e);showProfileError(e);});
})();