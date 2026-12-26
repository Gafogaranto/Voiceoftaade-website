(()=>{"use strict";
const db=window.supabase?.createClient("https://qnnmbngxunmjerpeoxrr.supabase.co","sb_publishable_S2_edmXWLvlB4P5Pyr-hDg_JLnP0F67"),$=id=>document.getElementById(id);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const initials=n=>(String(n||"V").trim().split(/\s+/).slice(0,2).map(x=>x[0]||"").join("").toUpperCase()||"V");
const ago=v=>{const m=Math.floor((Date.now()-new Date(v).getTime())/60000);return m<1?"Just now":m<60?m+"m ago":m<1440?Math.floor(m/60)+"h ago":new Date(v).toLocaleDateString([],{month:"short",day:"numeric"});};
const OFFICIAL_CREATOR_ID="70c70f60-5e28-42bd-9054-5077dc2ce27f";
let user=null,filter="for-you",offset=0,limit=12,hasMore=true,loading=false,profiles=new Map(),liked=new Set(),savedPosts=new Set(),echoedPosts=new Set(),creatorSubscriptions=new Set(),notInterested=new Set(),rankedFeedItems=[],cache=[],selectedBlob=null,selectedName="",previewUrl=null,sourceImage=null,editState={rotation:0,flip:false,brightness:100,contrast:100,saturation:100,ratio:"original",filter:"none",cropX:0,cropY:0};
let analyticsObserver=null,analyticsTimers=new Map(),previewCache=new Map(),feedSessionId=null;
function sessionId(){if(feedSessionId)return feedSessionId;try{feedSessionId=sessionStorage.getItem("vt-feed-session");if(!feedSessionId){feedSessionId=crypto.randomUUID?crypto.randomUUID():"vt-"+Date.now()+"-"+Math.random().toString(36).slice(2);sessionStorage.setItem("vt-feed-session",feedSessionId);}}catch(_){feedSessionId="vt-"+Date.now()+"-"+Math.random().toString(36).slice(2);}return feedSessionId;}
function eventAttribution(){let source="direct",host=null;try{if(document.referrer){const u=new URL(document.referrer);host=u.hostname.toLowerCase();source=u.hostname===location.hostname?"internal":"external";}}catch(_){}const q=new URLSearchParams(location.search);return{source,host,utm_source:q.get("utm_source"),utm_medium:q.get("utm_medium"),utm_campaign:q.get("utm_campaign")};}
function trackPostEvent(postId,eventType,linkHost=null){if(!db||!postId)return;const a=eventAttribution();db.rpc("track_reader_feed_post_event",{target_post_id:postId,target_event_type:eventType,target_session_id:sessionId(),target_source_type:a.source,target_referrer_host:a.host,target_link_host:linkHost,target_utm_source:a.utm_source,target_utm_medium:a.utm_medium,target_utm_campaign:a.utm_campaign}).then(r=>{if(r.error)console.warn("Post analytics event was not recorded:",r.error.message);}).catch(()=>{});}
function observePostImpressions(){if(!("IntersectionObserver" in window))return;if(!analyticsObserver)analyticsObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{const id=entry.target.dataset.postId;if(!id)return;if(entry.isIntersecting&&entry.intersectionRatio>=.5){if(!analyticsTimers.has(id)){const timer=setTimeout(()=>{if(entry.target.isConnected&&entry.isIntersecting&&entry.intersectionRatio>=.5)trackPostEvent(id,"impression");analyticsTimers.delete(id);},1000);analyticsTimers.set(id,timer);}}else if(analyticsTimers.has(id)){clearTimeout(analyticsTimers.get(id));analyticsTimers.delete(id);}}),{threshold:[.5]});document.querySelectorAll("#feedPosts [data-post-id]").forEach(node=>analyticsObserver.observe(node));}
async function hydrateLinkPreviews(root){if(!root)return;const nodes=[...root.querySelectorAll("[data-preview-url]")];await Promise.all(nodes.map(async node=>{const url=node.dataset.previewUrl;if(!url)return;let promise=previewCache.get(url);if(!promise){promise=db.functions.invoke("reader-link-preview",{body:{url}}).then(r=>{if(r.error)throw r.error;return r.data?.preview||null;}).catch(()=>null);previewCache.set(url,promise);}const p=await promise;if(!p)return;node.classList.remove("is-loading");node.innerHTML='<span class="feed-link-preview-mark" aria-hidden="true">↗</span><span class="feed-link-preview-copy"><strong>'+esc(p.title||new URL(url).hostname)+'</strong><small>'+esc(p.description||p.site_name||new URL(url).hostname)+'</small><em>'+esc(p.site_name||new URL(url).hostname)+'</em></span>'+(p.image_url?'<img class="feed-link-preview-image" src="'+esc(p.image_url)+'" alt="" loading="lazy" referrerpolicy="no-referrer">':'<span class="feed-link-preview-arrow" aria-hidden="true">↗</span>');}));}
async function openPostAnalytics(postId){
 const dialog=$("postAnalyticsDialog"),content=$("postAnalyticsContent");
 if(!dialog||!content)return;
 content.innerHTML='<p class="analytics-loading">Loading post performance…</p>';
 dialog.showModal();
 const [r,attribution,conversion]=await Promise.all([
  db.rpc("get_reader_feed_post_analytics",{target_post_id:postId}),
  db.rpc("get_reader_feed_post_attribution",{target_post_id:postId}),
  db.rpc("get_reader_feed_post_subscription_attribution",{target_post_id:postId})
 ]);
 if(r.error){content.textContent="Post analytics could not be loaded: "+r.error.message;return;}
 const a=Array.isArray(r.data)?r.data[0]:r.data,t=Array.isArray(attribution.data)?attribution.data[0]||{}:{};
 if(!a){content.textContent="No analytics are available for this post yet.";return;}
 const refs=Array.isArray(a.top_referrers)?a.top_referrers:[],days=Array.isArray(a.daily_impressions)?a.daily_impressions:[],campaigns=Array.isArray(t.top_campaigns)?t.top_campaigns:[],clickHosts=Array.isArray(t.top_link_hosts)?t.top_link_hosts:[];
 const newSubscribers=conversion.error?0:Number(conversion.data||0);
 content.innerHTML='<div class="analytics-kpis"><article><strong>'+Number(a.total_impressions||0).toLocaleString()+'</strong><span>Impressions</span></article><article><strong>'+Number(a.unique_viewers||0).toLocaleString()+'</strong><span>Reach · unique viewers</span></article><article><strong>'+Number(a.outbound_clicks||0).toLocaleString()+'</strong><span>Link clicks</span></article><article><strong>'+Number(a.shares||0).toLocaleString()+'</strong><span>Shares</span></article><article class="analytics-conversion-kpi"><strong>'+newSubscribers.toLocaleString()+'</strong><span>New subscribers from this post</span></article></div><div class="analytics-source-grid"><article><span>Direct / unknown</span><strong>'+Number(a.direct_impressions||0)+'</strong></article><article><span>Inside Voiceoftaade</span><strong>'+Number(a.internal_impressions||0)+'</strong></article><article><span>External referrals</span><strong>'+Number(a.external_impressions||0)+'</strong></article></div><section class="analytics-detail"><h3>Where readers came from</h3>'+(refs.length?refs.map(x=>'<p><span>'+esc(x.host)+'</span><strong>'+Number(x.views||0)+'</strong></p>').join(""):'<p class="analytics-muted">Referral sources will appear as visits are recorded.</p>')+'</section><section class="analytics-detail"><h3>Last 30 days</h3>'+(days.length?days.slice(-14).map(x=>'<p><span>'+esc(new Date(x.day).toLocaleDateString(undefined,{month:"short",day:"numeric"}))+'</span><strong>'+Number(x.views||0)+'</strong></p>').join(""):'<p class="analytics-muted">Daily impressions will appear here.</p>')+'</section><section class="analytics-detail"><h3>Campaign attribution</h3>'+(campaigns.length?campaigns.map(x=>'<p><span>'+esc([x.source,x.medium,x.campaign].filter(Boolean).join(" / "))+'</span><strong>'+Number(x.visits||0)+'</strong></p>').join(""):'<p class="analytics-muted">No UTM campaign tags have been detected.</p>')+'</section><section class="analytics-detail"><h3>Links readers clicked</h3>'+(clickHosts.length?clickHosts.map(x=>'<p><span>'+esc(x.host)+'</span><strong>'+Number(x.clicks||0)+'</strong></p>').join(""):'<p class="analytics-muted">No outbound link clicks have been recorded.</p>')+'</section><p class="analytics-footnote">An impression is counted after a post is at least 50% visible for one second. Subscriber conversions are counted when a reader subscribes through this post. Existing subscriptions are not counted again.</p>';
}
const avatar=p=>'<span class="reader-avatar">'+(p?.avatar_url?'<img src="'+esc(p.avatar_url)+'" alt="">':esc(initials(p?.display_name)))+'</span>';
function say(s,bad=false){$("postFeedback").textContent=s;$("postFeedback").style.color=bad?"#a34d42":"#315f4e";}
function safeRichHtml(html){
 const doc=new DOMParser().parseFromString("<div>"+String(html||"")+"</div>","text/html"),root=doc.body.firstElementChild;
 const allowed=new Set(["P","DIV","BR","STRONG","B","EM","I","H2","H3","UL","OL","LI","BLOCKQUOTE","A"]);
 const clean=node=>{[...node.childNodes].forEach(child=>{if(child.nodeType===Node.COMMENT_NODE){child.remove();return;}if(child.nodeType!==Node.ELEMENT_NODE)return;if(!allowed.has(child.tagName)){clean(child);child.replaceWith(...child.childNodes);return;}const rawHref=child.tagName==="A"?(child.getAttribute("href")||""):"";[...child.attributes].forEach(a=>child.removeAttribute(a.name));if(child.tagName==="A"){const safe=rawHref.startsWith("https://")||rawHref.startsWith("http://")||rawHref.startsWith("mailto:");if(safe){child.setAttribute("href",rawHref);child.setAttribute("target","_blank");child.setAttribute("rel","noopener noreferrer");}}clean(child);});};
 clean(root);return root.innerHTML;
}
function plainText(html){const d=new DOMParser().parseFromString(String(html||""),"text/html");d.body.querySelectorAll("br").forEach(n=>n.replaceWith(d.createTextNode("\n")));d.body.querySelectorAll("p,div,h2,h3,li,blockquote").forEach(n=>n.append(d.createTextNode("\n")));return(d.body.textContent||"").replace(/\u00a0/g," ").replace(/[ \t]+\n/g,"\n").replace(/\n{3,}/g,"\n\n").trim();}
function editorHtml(){return safeRichHtml($("postEditor").innerHTML);}
function countText(){const n=plainText($("postEditor").innerHTML).length;$("postCount").textContent=n.toLocaleString()+" / 12,000";return n;}
async function getProfiles(ids){const missing=[...new Set(ids)].filter(id=>id&&!profiles.has(id));if(missing.length){const batch=await db.rpc("get_public_reader_feed_author_cards",{target_user_ids:missing});if(!batch.error)(batch.data||[]).forEach(p=>{if(p?.id)profiles.set(p.id,p);});const unresolved=missing.filter(id=>!profiles.has(id));if(unresolved.length){const results=await Promise.all(unresolved.map(id=>db.rpc("get_public_reader_profile_card",{target_user_id:id})));results.forEach(r=>{const p=Array.isArray(r.data)?r.data[0]:r.data;if(p?.id)profiles.set(p.id,p);});}}return profiles;}
async function signedImage(path){if(!path)return null;const r=await db.storage.from("reader-feed-images").createSignedUrl(path,3600);return r.error?null:r.data?.signedUrl||null;}
const feedIcon=k=>{const paths={like:'<path d="M7 10v11H3V10h4Zm4 11h6.2a2 2 0 0 0 1.9-1.4l2.1-7A2 2 0 0 0 19.3 10H14l.7-4.1A2.5 2.5 0 0 0 12.2 3L7 10v11h4Z"/>',comment:'<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-4-.9L3 21l1.9-4.7a9 9 0 0 1-.9-4.3A8.5 8.5 0 0 1 12.5 3h.5a8.5 8.5 0 0 1 8 8Z"/>',save:'<path d="M6 4h12v17l-6-4-6 4V4Z"/>',echo:'<path d="M4 12a8 8 0 0 1 13.7-5.7L20 8.5"/><path d="M20 3v5.5h-5.5"/><path d="M20 12a8 8 0 0 1-13.7 5.7L4 15.5"/><path d="M4 21v-5.5h5.5"/>',share:'<path d="M12 16V3m-5 5 5-5 5 5"/><path d="M5 13v7h14v-7"/>',insights:'<path d="M3 3v18h18"/><path d="m7 14 4-4 3 3 6-7"/>'};return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+paths[k]+'</svg>';};
function linkedPostContent(p){
 const raw=p.content_html?safeRichHtml(p.content_html):esc(p.body||"").replace(/\n/g,"<br>");
 const doc=new DOMParser().parseFromString("<div>"+raw+"</div>","text/html"),root=doc.body.firstElementChild;
 const walker=doc.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[];let node;
 while((node=walker.nextNode()))if(/https?:\/\//i.test(node.nodeValue)&&!node.parentElement.closest("a"))nodes.push(node);
 const found=[];
 nodes.forEach(textNode=>{const value=textNode.nodeValue,rx=/https?:\/\/[^\s<>"']+/gi,frag=doc.createDocumentFragment();let last=0,m;
 while((m=rx.exec(value))){let url=m[0],tail="";while(/[),.!?;:]$/.test(url)){tail=url.slice(-1)+tail;url=url.slice(0,-1);}if(!url)continue;frag.append(doc.createTextNode(value.slice(last,m.index)));let valid=false;try{const u=new URL(url);valid=u.protocol==="https:"||u.protocol==="http:";}catch(_){}if(valid){const a=doc.createElement("a");a.href=url;a.textContent=url;a.target="_blank";a.rel="noopener noreferrer";a.className="feed-inline-link";frag.append(a);found.push(url);}else frag.append(doc.createTextNode(m[0]));if(tail)frag.append(doc.createTextNode(tail));last=m.index+m[0].length;}
 frag.append(doc.createTextNode(value.slice(last)));textNode.replaceWith(frag);
 });
 const urls=[...new Set([...found,...Array.from(root.querySelectorAll("a[href^=\"http\"]")).map(a=>a.href)])].slice(0,3),previews=urls.map(url=>'<a class="feed-link-preview is-loading" data-preview-url="'+esc(url)+'" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer"><span class="feed-link-preview-mark" aria-hidden="true">↗</span><span class="feed-link-preview-copy"><strong>Loading link preview…</strong><small>'+esc(new URL(url).hostname)+'</small></span></a>').join("");
 return {html:root.innerHTML,previews};
}
function card(p){
 const a=profiles.get(p.author_id)||{},n=p.like_count||0,c=p.comment_count||0,e=p.echo_count||0,on=liked.has(p.id),isSaved=savedPosts.has(p.id),isEchoed=echoedPosts.has(p.id),type=p.post_type||"note",label=type==="article"?"ARTICLE":type==="image"?"IMAGE":"NOTE",own=user?.id===p.author_id,isSubscribed=creatorSubscriptions.has(p.author_id);
 const linked=linkedPostContent(p),content=linked.html,captionLinked=p.caption?linkedPostContent({body:p.caption}):{html:"",previews:""};
 const imageOverlay=content||captionLinked.html;
 const media=p.image_url?'<figure class="feed-post-media feed-post-media-feature"><img src="'+esc(p.image_url)+'" alt="'+esc(p.caption||p.title||"Reader image")+'" loading="lazy">'+(p.title||imageOverlay?'<figcaption><span class="feed-post-media-kind">'+label+'</span>'+(p.title?'<h3>'+esc(p.title)+'</h3>':"")+(imageOverlay?'<div class="feed-post-media-copy">'+imageOverlay+'</div>':"")+'</figcaption>':"")+'</figure>':"";
 const textContent=!p.image_url?((p.title?'<h3 class="post-title">'+esc(p.title)+'</h3>':"")+(content?'<div class="post-body">'+content+'</div>':"")):"";
 const permalink='community.html?post='+encodeURIComponent(p.id)+'#post-'+encodeURIComponent(p.id);
 const subscriberNote=own?'<span class="post-subscriber-count">+'+Number(p.new_subscribers||0).toLocaleString()+' subscribers</span>':"";
 const subscribeButton=own?"":'<button class="post-action post-subscribe-action '+(isSubscribed?"is-subscribed":"")+'" data-action="subscribe" data-id="'+p.id+'" data-author="'+p.author_id+'" '+(isSubscribed?"disabled":"")+' aria-label="'+(isSubscribed?"Subscribed":"Subscribe to this writer")+'"><span class="post-subscribe-mark">＋</span><span>'+(isSubscribed?"Subscribed":"Subscribe")+'</span></button>';
 const menu='<details class="post-more"><summary aria-label="More post actions">•••</summary><div class="post-more-menu">'+(own?'<button type="button" data-action="analytics" data-id="'+p.id+'">View insights</button>':"")+'<button type="button" data-action="copy-link" data-id="'+p.id+'">Copy post link</button>'+(own?"":'<button type="button" data-action="not-interested" data-id="'+p.id+'">Show me less like this</button><button type="button" data-action="report" data-id="'+p.id+'">Report post</button>')+'</div></details>';
 return '<article class="feed-post-card" data-post-id="'+p.id+'" id="post-'+p.id+'"><div class="post-author">'+avatar(a)+'<div class="post-author-info"><a href="profile.html?id='+encodeURIComponent(p.author_id)+'">'+esc(a.display_name||"Voiceoftaade reader")+'</a><span>'+ago(p.created_at)+'</span></div><span class="post-kind">'+label+'</span><span class="post-audience">'+(p.visibility==="followers"?"Followers":"Public")+'</span>'+menu+'</div>'+textContent+linked.previews+media+(p.image_url&&captionLinked.previews?captionLinked.previews:"")+'<a class="feed-post-permalink" href="'+permalink+'">Open post <span aria-hidden="true">↗</span></a><div class="post-insights"><span>'+n+' likes</span><span>'+c+' replies</span><span>'+e+' echoes</span>'+subscriberNote+'</div><div class="post-actions"><button class="post-action '+(on?"is-liked":"")+'" data-action="like" data-id="'+p.id+'" aria-label="Like post">'+feedIcon("like")+'<span>'+n+' Like</span></button><button class="post-action" data-action="comments" data-id="'+p.id+'" aria-label="Comment on post">'+feedIcon("comment")+'<span>'+c+' Comment</span></button><button class="post-action '+(isSaved?"is-saved":"")+'" data-action="save" data-id="'+p.id+'" aria-label="'+(isSaved?"Unsave post":"Save post")+'">'+feedIcon("save")+'<span>'+(isSaved?"Saved":"Save")+'</span></button><button class="post-action '+(isEchoed?"is-echoed":"")+'" data-action="echo" data-id="'+p.id+'" aria-label="Echo post">'+feedIcon("echo")+'<span>'+e+' Echo</span></button>'+subscribeButton+'<button class="post-action" data-action="share" data-id="'+p.id+'" aria-label="Share post">'+feedIcon("share")+'<span>Share</span></button></div><section class="post-comments" id="comments-'+p.id+'" hidden><div class="comment-list" id="comment-list-'+p.id+'"></div><form class="comment-form" data-post="'+p.id+'"><input name="comment" maxlength="3000" placeholder="Write a thoughtful reply…" required><button type="submit">Reply</button></form></section></article>';
}
function embeddedOriginal(p){
 const a=profiles.get(p.author_id)||{},linked=linkedPostContent(p);
 const captionLinked=p.caption?linkedPostContent({body:p.caption}):{html:"",previews:""};
 const media=p.image_url?'<figure class="feed-post-media"><img src="'+esc(p.image_url)+'" alt="'+esc(p.caption||p.title||"Reader image")+'" loading="lazy">'+(p.caption?'<figcaption>'+captionLinked.html+'</figcaption>':"")+'</figure>':"";
 return '<div class="feed-echo-original-card"><div class="feed-echo-original-author">'+avatar(a)+'<span><a href="profile.html?id='+encodeURIComponent(p.author_id)+'">'+esc(a.display_name||"Voiceoftaade reader")+'</a><small>'+ago(p.created_at)+'</small></span></div>'+(p.title?'<h4>'+esc(p.title)+'</h4>':"")+(linked.html?'<div class="post-body">'+linked.html+'</div>':"")+linked.previews+media+captionLinked.previews+'</div>';
}
function echoCard(echo,original){
 const author=profiles.get(echo.user_id)||{},name=author.display_name||"A reader";
 const note=String(echo.commentary||"").trim();
 return '<article class="feed-post-card feed-echo-card" data-post-id="'+original.id+'" data-echo-id="'+echo.id+'" id="echo-'+echo.id+'"><div class="feed-echo-heading">'+avatar(author)+'<div class="post-author-info"><a href="profile.html?id='+encodeURIComponent(echo.user_id)+'">'+esc(name)+'</a><span>'+ago(echo.created_at)+'</span></div><span class="feed-echo-label">ECHO</span></div>'+(note?'<div class="feed-echo-commentary">'+esc(note)+'</div>':'<p class="feed-echo-no-comment">'+esc(name)+' echoed this post.</p>')+'<div class="feed-echo-original"><div class="feed-echo-original-kicker">ORIGINAL POST</div>'+embeddedOriginal(original)+'</div><a class="feed-echo-open-link" href="community.html#post-'+original.id+'">Open original discussion ↗</a></article>';
}
async function enrich(rows){
 if(!rows.length)return rows;
 await getProfiles(rows.map(x=>x.author_id));
 const ids=rows.map(x=>x.id),[l,c,e,us,ue]=await Promise.all([
  db.from("reader_feed_likes").select("post_id").in("post_id",ids),
  db.from("reader_feed_comments").select("post_id").in("post_id",ids),
  db.from("reader_feed_echoes").select("post_id").in("post_id",ids),
  user?db.from("reader_feed_saves").select("post_id").eq("user_id",user.id).in("post_id",ids):Promise.resolve({data:[]}),
  user?db.from("reader_feed_echoes").select("post_id").eq("user_id",user.id).in("post_id",ids):Promise.resolve({data:[]})
 ]);
 const lc={},cc={},ec={};
 (l.data||[]).forEach(x=>lc[x.post_id]=(lc[x.post_id]||0)+1);
 (c.data||[]).forEach(x=>cc[x.post_id]=(cc[x.post_id]||0)+1);
 (e.data||[]).forEach(x=>ec[x.post_id]=(ec[x.post_id]||0)+1);
 (us.data||[]).forEach(x=>savedPosts.add(x.post_id));
 (ue.data||[]).forEach(x=>echoedPosts.add(x.post_id));
 return Promise.all(rows.map(async p=>({...p,like_count:lc[p.id]||0,comment_count:cc[p.id]||0,echo_count:ec[p.id]||0,image_url:p.image_path?await signedImage(p.image_path):null})));
}
function readSeenPostIds(){
 try{const value=JSON.parse(sessionStorage.getItem("vt-home-seen-posts")||"[]");return new Set(Array.isArray(value)?value:[]);}catch(_){return new Set();}
}
function writeSeenPostIds(ids){
 try{sessionStorage.setItem("vt-home-seen-posts",JSON.stringify([...ids].slice(-500)));}catch(_){}
}
function rankHomePosts(posts,followedIds,subscribedIds){
 if(filter==="latest")return posts.sort((a,b)=>new Date(b.created_at)-new Date(a.created_at));
 const now=Date.now(),followed=new Set(followedIds),subscribed=new Set(subscribedIds),authors=new Map();
 const scored=posts.filter(p=>p.author_id!==OFFICIAL_CREATOR_ID).map(p=>{
  const ageHours=Math.max(0,(now-new Date(p.created_at).getTime())/3600000);
  const recency=18*Math.exp(-ageHours/96);
  const network=(followed.has(p.author_id)?30:0)+(subscribed.has(p.author_id)?42:0);
  const engagement=Math.min(24,(Number(p.like_count||0)*1.3)+(Number(p.comment_count||0)*2.2)+(Number(p.echo_count||0)*1.7));
  const variety=Math.random()*13;
  return {post:p,score:network+recency+engagement+variety};
 }).sort((a,b)=>b.score-a.score);
 const diverse=[];
 const deferred=[];
 for(const item of scored){
  const count=authors.get(item.post.author_id)||0;
  if(count<2){diverse.push(item.post);authors.set(item.post.author_id,count+1);}else deferred.push(item.post);
 }
 const unseen=readSeenPostIds();
 let fresh=[...diverse,...deferred].filter(p=>!unseen.has(p.id));
 if(!fresh.length)fresh=[...diverse,...deferred];
 const official=posts.filter(p=>p.author_id===OFFICIAL_CREATOR_ID).sort((a,b)=>new Date(b.created_at)-new Date(a.created_at)).slice(0,3);
 return [...official,...fresh];
}
async function load(reset=false){
 if(loading)return;
 loading=true;
 try{
  if(reset){offset=0;hasMore=true;rankedFeedItems=[];cache=[];if($("feedPosts"))$("feedPosts").innerHTML='<p class="feed-loading">Finding something worth reading…</p>';}
  $("feedHeading").textContent=filter==="following"?"Following":filter==="latest"?"Latest":"For you";
  if(reset){
   let followedIds=[],subscribedIds=[...creatorSubscriptions];
   if(user){
    const [f,sr]=await Promise.all([
     db.from("reader_follows").select("followed_id").eq("follower_id",user.id),
     db.from("reader_creator_subscriptions").select("creator_id").eq("subscriber_id",user.id).eq("status","active")
    ]);
    followedIds=(f.data||[]).map(x=>x.followed_id);
    subscribedIds=(sr.data||[]).map(x=>x.creator_id);
    creatorSubscriptions=new Set(subscribedIds);
   }
   let query=db.from("reader_feed_posts").select("*").order("created_at",{ascending:false}).limit(120);
   if(filter==="following"){
    const ids=[...new Set([...followedIds,...subscribedIds,OFFICIAL_CREATOR_ID])];
    query=query.in("author_id",ids);
   }
   const [r,official]=await Promise.all([
    query,
    db.from("reader_feed_posts").select("*").eq("author_id",OFFICIAL_CREATOR_ID).order("created_at",{ascending:false}).limit(30)
   ]);
   if(r.error)throw r.error;
   const raw=[...(r.data||[]),...(official.data||[])];
   const unique=[...new Map(raw.filter(p=>!notInterested.has(p.id)).map(p=>[p.id,p])).values()];
   const postRows=await enrich(unique);
   await Promise.all(postRows.filter(p=>user?.id===p.author_id).map(async p=>{
    const conversion=await db.rpc("get_reader_feed_post_subscription_attribution",{target_post_id:p.id});
    p.new_subscribers=conversion.error?0:Number(conversion.data||0);
   }));
   cache=postRows;
   const echoQuery=db.from("reader_feed_echoes").select("id,post_id,user_id,commentary,created_at").order("created_at",{ascending:false}).limit(30);
   const er=await echoQuery;
   let echoItems=[];
   if(!er.error&&Array.isArray(er.data)&&er.data.length){
    const echoRows=er.data;
    await getProfiles(echoRows.map(x=>x.user_id));
    const originals=await db.from("reader_feed_posts").select("*").in("id",[...new Set(echoRows.map(x=>x.post_id))]);
    const known=new Set(cache.map(x=>x.id));
    const extras=(originals.data||[]).filter(x=>!known.has(x.id));
    const enrichedExtras=await enrich(extras);
    const originalMap=new Map([...cache,...enrichedExtras].map(x=>[x.id,x]));
    echoItems=echoRows.flatMap(echo=>{const original=originalMap.get(echo.post_id);return original?[{kind:"echo",echo,original,created_at:echo.created_at}]:[];});
   }
   const visiblePosts=rankHomePosts(postRows,followedIds,subscribedIds);
   const directPostId=new URLSearchParams(location.search).get("post");
   if(directPostId){
    const direct=visiblePosts.find(p=>p.id===directPostId)||cache.find(p=>p.id===directPostId);
    if(direct)visiblePosts.unshift(direct);
   }
   rankedFeedItems=[
    ...visiblePosts.map(post=>({kind:"post",post,created_at:post.created_at})),
    ...echoItems
   ];
   if(filter==="latest")rankedFeedItems.sort((a,b)=>new Date(b.created_at)-new Date(a.created_at));
  }
  if(offset>=rankedFeedItems.length&&reset===false){hasMore=false;$("loadMorePosts").hidden=true;loading=false;return;}
  const page=rankedFeedItems.slice(offset,offset+limit);
  offset+=page.length;
  if(reset)$("feedPosts").innerHTML="";
  if(filter!=="latest"){
   const seen=readSeenPostIds();
   page.filter(item=>item.kind==="post"&&item.post.author_id!==OFFICIAL_CREATOR_ID).forEach(item=>seen.add(item.post.id));
   writeSeenPostIds(seen);
  }
  if(!page.length&&reset)$("feedPosts").innerHTML='<p class="feed-empty">No posts have been published here yet. Start the conversation.</p>';
  else if(page.length)$("feedPosts").insertAdjacentHTML("beforeend",page.map(item=>item.kind==="post"?card(item.post):echoCard(item.echo,item.original)).join(""));
  hydrateLinkPreviews($("feedPosts"));
  observePostImpressions();
  hasMore=offset<rankedFeedItems.length;
  $("loadMorePosts").hidden=!hasMore;
  $("feedRefreshHint").textContent=rankedFeedItems.length?"A fresh mix of followed writers, subscribed creators and community picks":"Fresh perspectives from across the network";
  const focusId=new URLSearchParams(location.search).get("post");
  if(reset&&focusId)setTimeout(()=>document.getElementById("post-"+focusId)?.scrollIntoView({behavior:"smooth",block:"center"}),180);
 }catch(error){
  $("feedPosts").innerHTML='<p class="feed-empty">The Home feed could not load: '+esc(error.message||"Please refresh and try again.")+'</p>';
  say("Feed refresh did not complete.",true);
 }finally{loading=false;}
}
async function comments(id){
 const box=$("comments-"+id),list=$("comment-list-"+id);box.hidden=false;list.innerHTML='<span class="feed-muted">Loading replies…</span>';
 const r=await db.from("reader_feed_comments").select("*").eq("post_id",id).order("created_at").limit(30);if(r.error){list.textContent=r.error.message;return;}await getProfiles((r.data||[]).map(x=>x.author_id));
 list.innerHTML=(r.data||[]).map(c=>{const p=profiles.get(c.author_id)||{};return '<div class="feed-comment">'+avatar(p)+'<div><strong>'+esc(p.display_name||"Reader")+'</strong><p>'+esc(c.body)+'</p></div></div>';}).join("")||'<span class="feed-muted">No replies yet. Start the conversation.</span>';
}
function wrapShareText(ctx,text,maxWidth,maxLines){const words=String(text||"").split(/\s+/),lines=[];let line="";for(const word of words){const test=line?line+" "+word:word;if(ctx.measureText(test).width>maxWidth&&line){lines.push(line);line=word;if(lines.length>=maxLines)break;}else line=test;}if(line&&lines.length<maxLines)lines.push(line);if(lines.length===maxLines&&lines.join(" ").length<String(text||"").length)lines[lines.length-1]=lines[lines.length-1].replace(/[.,;:]?$/,"…");return lines;}
async function sharePostImage(post){
 if(!post)throw new Error("This post is no longer available.");
 const canvas=document.createElement("canvas");canvas.width=1080;canvas.height=1350;const ctx=canvas.getContext("2d");
 ctx.fillStyle="#fbf8f1";ctx.fillRect(0,0,1080,1350);ctx.fillStyle="#315f4e";ctx.fillRect(0,0,1080,18);
 try{const logo=new Image();await new Promise((resolve,reject)=>{logo.onload=resolve;logo.onerror=reject;logo.src="assets/voiceoftaade-logo.jpg";});ctx.drawImage(logo,72,48,88,88);}catch(_){}
 ctx.fillStyle="#20342e";ctx.font="700 34px Georgia";ctx.fillText("VOICEOFTAADE",184,92);ctx.fillStyle="#bd6655";ctx.font="700 17px Arial";ctx.fillText("READ · REFLECT · CONNECT",184,124);
 const author=profiles.get(post.author_id)||{},display=author.display_name||"Voiceoftaade reader";
 ctx.fillStyle="#20342e";ctx.font="700 27px Arial";ctx.fillText(display.slice(0,45),72,210);
 ctx.fillStyle="#89948c";ctx.font="20px Arial";ctx.fillText("@"+display.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"").slice(0,28),72,245);
 let y=325;
 if(post.title){ctx.fillStyle="#20342e";ctx.font="600 46px Georgia";wrapShareText(ctx,post.title,920,2).forEach(line=>{ctx.fillText(line,72,y);y+=59;});y+=10;}
 const summary=plainText(post.content_html||post.body||post.caption||"");
 ctx.fillStyle="#4a5b51";ctx.font="29px Arial";wrapShareText(ctx,summary,920,4).forEach(line=>{ctx.fillText(line,72,y);y+=47;});
 if(post.image_url){try{const im=new Image();im.crossOrigin="anonymous";await new Promise((resolve,reject)=>{im.onload=resolve;im.onerror=reject;im.src=post.image_url;});const top=Math.min(850,Math.max(y+24,650)),w=920,h=Math.min(420,w*im.height/im.width);ctx.drawImage(im,72,top,w,h);}catch(_){}}
 ctx.fillStyle="#bd6655";ctx.fillRect(72,1245,936,2);ctx.fillStyle="#20342e";ctx.font="700 22px Arial";ctx.fillText("Read the conversation on Voiceoftaade",72,1293);
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"));if(!blob)throw new Error("The share image could not be created.");
 const file=new File([blob],"voiceoftaade-post.png",{type:"image/png"});
 if(navigator.share&&navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:post.title||"Voiceoftaade post",text:"Shared from Voiceoftaade"});return true;}
 const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="voiceoftaade-post.png";a.click();setTimeout(()=>URL.revokeObjectURL(url),1200);say("Your Voiceoftaade share image is ready.");return false;
}
async function suggestions(){
 const target=$("readerStories");if(target){
  target.innerHTML='<span class="feed-muted">Finding recent reader updates…</span>';
  let q=db.from("reader_feed_posts").select("id,author_id,title,body,image_path,created_at").order("created_at",{ascending:false}).limit(40);
  // Stories introduce public reader posts across the community, not only followed accounts.
  const r=await q;if(!r.error){
   const rows=r.data||[];
   await getProfiles(rows.map(x=>x.author_id));
   const seen=new Set(),stories=[];
   for(const item of rows){
    if(seen.has(item.author_id)||!profiles.has(item.author_id))continue;
    seen.add(item.author_id);
    const person=profiles.get(item.author_id)||{};
    const image=item.image_path?await signedImage(item.image_path):null;
    stories.push({...item,story_image:image||person.avatar_url||null,story_name:person.display_name||"Reader"});
   }
   target.innerHTML=stories.length?stories.slice(0,14).map(item=>{
    const image=item.story_image?'<img src="'+esc(item.story_image)+'" alt="" loading="lazy">':avatar(profiles.get(item.author_id));
    const person=profiles.get(item.author_id)||{};
    return '<button class="reader-story" type="button" data-story-post="'+esc(item.id)+'" title="Open '+esc(item.story_name)+' latest update"><span class="reader-story-ring">'+image+'</span><strong>'+esc(item.story_name)+'</strong><small>'+ago(item.created_at)+'</small></button>';
   }).join(""):'<p class="feed-muted">Reader updates will appear here as people publish.</p>';
  }else target.innerHTML='<p class="feed-muted">Reader updates are temporarily unavailable.</p>';
 }
 $("suggestedReaders").innerHTML='<span class="feed-muted">Discover readers through their posts. Open a profile to follow their work.</span>';
}
function setPostType(){
 const type=$("postType").value,isImage=type==="image",isArticle=type==="article";
 $("richEditorWrap").hidden=isImage;$("postTitle").hidden=isImage;if(isImage)$("postTitle").value="";$("postTitle").placeholder=isArticle?"Article headline":"Title (optional for a note)";
 $("editorTypeHint").textContent=isImage?"Share an image with an optional caption.":isArticle?"A longer piece with headings and subheadings.":"A quick thought or reflection.";
 $("publishPost").textContent=isImage?"Publish image":isArticle?"Publish article":"Publish note";
 if(isImage&&!selectedBlob){$("postImageInput").click();}
}
function resetEdits(){editState={rotation:0,flip:false,brightness:100,contrast:100,saturation:100,ratio:"original",filter:"none"};}
function filterCss(){return ({none:"",mono:"grayscale(100%)",sepia:"sepia(72%)",warm:"sepia(24%) saturate(135%) hue-rotate(-8deg)",cool:"saturate(92%) hue-rotate(12deg)",vivid:"saturate(165%) contrast(108%)",fade:"saturate(72%) contrast(88%) brightness(108%)"})[editState.filter]||"";}
function updateEditorPreview(){
 if(!sourceImage)return;const img=$("imageEditorPreview");const source=sourceImage.currentSrc||sourceImage.src;if(source&&img.src!==source)img.src=source;img.alt="Preview of the image being edited";img.style.display="block";img.style.filter="brightness("+editState.brightness+"%) contrast("+editState.contrast+"%) saturate("+editState.saturation+"%) "+filterCss();img.style.transform="rotate("+editState.rotation+"deg) scaleX("+(editState.flip?-1:1)+")";img.style.objectFit=editState.ratio==="original"?"contain":"cover";img.style.objectPosition=(50+editState.cropX)+"% "+(50+editState.cropY)+"%";$("cropXValue").textContent=editState.cropX+"%";$("cropYValue").textContent=editState.cropY+"%";
 const ratios={"original":null,"1:1":"1 / 1","4:5":"4 / 5","16:9":"16 / 9"};$("imageEditorPreviewWrap").style.aspectRatio=ratios[editState.ratio]||"auto";
 $("brightnessValue").textContent=editState.brightness+"%";$("contrastValue").textContent=editState.contrast+"%";$("saturationValue").textContent=editState.saturation+"%";
}
function openImageEditor(){if(!sourceImage)return;$("imageEditorModal").hidden=false;updateEditorPreview();document.body.classList.add("image-editor-open");}
function closeImageEditor(){$("imageEditorModal").hidden=true;document.body.classList.remove("image-editor-open");if(!selectedBlob){sourceImage=null;$("postImageInput").value="";}}
async function renderEditedImage(){
 if(!sourceImage)return null;const img=sourceImage,rot=((editState.rotation%360)+360)%360,ow=rot%180?img.naturalHeight:img.naturalWidth,oh=rot%180?img.naturalWidth:img.naturalHeight;
 let cw=ow,ch=oh;if(editState.ratio!=="original"){const [rw,rh]=editState.ratio.split(":").map(Number),ratio=rw/rh;if(cw/ch>ratio)cw=ch*ratio;else ch=cw/ratio;}
 const scale=Math.min(1,1600/Math.max(cw,ch)),outW=Math.max(1,Math.round(cw*scale)),outH=Math.max(1,Math.round(ch*scale));
 const canvas=document.createElement("canvas");canvas.width=outW;canvas.height=outH;const ctx=canvas.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,outW,outH);ctx.translate(outW/2,outH/2);ctx.scale(scale,scale);ctx.translate(-((ow-cw)*editState.cropX/100),-((oh-ch)*editState.cropY/100));ctx.rotate(rot*Math.PI/180);ctx.scale(editState.flip?-1:1,1);ctx.filter="brightness("+editState.brightness+"%) contrast("+editState.contrast+"%) saturate("+editState.saturation+"%) "+filterCss();ctx.drawImage(img,-img.naturalWidth/2,-img.naturalHeight/2);
 return new Promise(resolve=>canvas.toBlob(b=>resolve(b),"image/webp",.88));
}
function showImagePreview(blob,name){
 if(previewUrl)URL.revokeObjectURL(previewUrl);previewUrl=URL.createObjectURL(blob);selectedBlob=blob;selectedName=name||"Edited image.webp";
 $("imagePreview").src=previewUrl;$("imagePreviewName").textContent=selectedName;$("imagePreviewCard").hidden=false;
}
$("postType").addEventListener("change",setPostType);
const composer=$("postComposer"),composeFab=$("openPostComposer");
function openComposer(){composer.hidden=false;composeFab.hidden=true;composeFab.setAttribute("aria-expanded","true");$("postEditor").focus({preventScroll:true});}
function closeComposer(){composer.hidden=true;composeFab.hidden=false;composeFab.setAttribute("aria-expanded","false");}
composeFab?.addEventListener("click",openComposer);$("closePostComposer")?.addEventListener("click",closeComposer);
$("postEditor").addEventListener("input",countText);
$("postEditor").addEventListener("paste",e=>{e.preventDefault();const t=(e.clipboardData||window.clipboardData).getData("text/plain");document.execCommand("insertText",false,t);});
document.querySelectorAll("[data-format]").forEach(b=>b.addEventListener("click",()=>{$("postEditor").focus();const f=b.dataset.format;if(f==="bold"||f==="italic")document.execCommand(f,false,null);else if(f==="h2"||f==="h3"||f==="p")document.execCommand("formatBlock",false,f);else if(f==="ul")document.execCommand("insertUnorderedList",false,null);else if(f==="ol")document.execCommand("insertOrderedList",false,null);else if(f==="quote")document.execCommand("formatBlock",false,"blockquote");countText();}));
$("postImageInput").addEventListener("change",e=>{
 const file=e.target.files?.[0];if(!file)return;if(!["image/jpeg","image/png","image/webp"].includes(file.type)){say("Choose a JPG, PNG or WebP image only.",true);e.target.value="";return;}if(file.size>8*1024*1024){say("This image is larger than 8 MB. Choose a smaller image.",true);e.target.value="";return;}
 selectedBlob=null;$("imagePreviewCard").hidden=true;if(previewUrl)URL.revokeObjectURL(previewUrl);previewUrl=null;
 const reader=new FileReader();reader.onload=()=>{const img=new Image();img.onload=()=>{sourceImage=img;selectedName=file.name;resetEdits();openImageEditor();};img.onerror=()=>say("This image could not be opened.",true);img.src=reader.result;};reader.readAsDataURL(file);
});
["imageBrightness","imageContrast","imageSaturation"].forEach(id=>$(id).addEventListener("input",()=>{editState[id==="imageBrightness"?"brightness":id==="imageContrast"?"contrast":"saturation"]=Number($(id).value);updateEditorPreview();}));
$("imageCropRatio").addEventListener("change",()=>{editState.ratio=$("imageCropRatio").value;updateEditorPreview();});
["imageCropX","imageCropY"].forEach(id=>$(id).addEventListener("input",()=>{editState[id==="imageCropX"?"cropX":"cropY"]=Number($(id).value);updateEditorPreview();}));
$("imageFilter").addEventListener("change",()=>{editState.filter=$("imageFilter").value;updateEditorPreview();});
$("rotateImageButton").addEventListener("click",()=>{editState.rotation=(editState.rotation+90)%360;updateEditorPreview();});
$("flipImageButton").addEventListener("click",()=>{editState.flip=!editState.flip;updateEditorPreview();});
$("resetImageEdits").addEventListener("click",()=>{resetEdits();$("imageCropRatio").value="original";$("imageFilter").value="none";$("imageCropX").value=$("imageCropY").value=0;$("imageBrightness").value=$("imageContrast").value=$("imageSaturation").value=100;updateEditorPreview();});
$("closeImageEditor").addEventListener("click",closeImageEditor);$("cancelImageEdits").addEventListener("click",closeImageEditor);$("imageEditorModal").addEventListener("click",e=>{if(e.target.hasAttribute("data-close-image-editor"))closeImageEditor();});
$("applyImageEdits").addEventListener("click",async()=>{const b=$("applyImageEdits");b.disabled=true;b.textContent="Applying…";try{const blob=await renderEditedImage();if(!blob)throw new Error("Image editing failed.");showImagePreview(blob,selectedName.replace(/\.[^.]+$/,"")+".webp");closeImageEditor();say("Image ready to publish.");}catch(e){say(e.message||"Could not edit image.",true);}b.disabled=false;b.textContent="Apply edits";});
$("editImageButton").addEventListener("click",openImageEditor);
$("removeImageButton").addEventListener("click",()=>{selectedBlob=null;sourceImage=null;$("imagePreviewCard").hidden=true;$("postImageInput").value="";$("postCaption").value="";if(previewUrl)URL.revokeObjectURL(previewUrl);previewUrl=null;});
$("postForm").addEventListener("submit",async e=>{
 e.preventDefault();if(!user){location.href="account.html";return;}
 const type=$("postType").value,title=$("postTitle").value.trim(),html=type==="image"?"":editorHtml(),body=plainText(html),caption=$("postCaption").value.trim();
 if(type==="image"&&!selectedBlob){say("Add an image before publishing.",true);return;}
 if(type==="article"&&(!title||!body)){say("An article needs a headline and some writing.",true);return;}
 if(type==="note"&&!body&&!selectedBlob){say("Write a note or add an image first.",true);return;}
 if(body.length>12000){say("Your post is over the 12,000 character limit.",true);return;}
 const button=$("publishPost");button.disabled=true;button.textContent="Publishing…";say("Preparing your post…");let imagePath=null;
 try{
  if(selectedBlob){imagePath=user.id+"/"+crypto.randomUUID()+".webp";const up=await db.storage.from("reader-feed-images").upload(imagePath,selectedBlob,{contentType:"image/webp",cacheControl:"3600",upsert:false});if(up.error)throw up.error;}
  const payload={author_id:user.id,title:title||null,body:body||"",visibility:$("postVisibility").value,post_type:type,caption:caption||null,content_html:html||null,image_path:imagePath};
  const r=await db.from("reader_feed_posts").insert(payload).select("id").single();if(r.error)throw r.error;
  $("postEditor").innerHTML="";$("postTitle").value="";$("postCaption").value="";$("postImageInput").value="";$("imagePreviewCard").hidden=true;selectedBlob=null;sourceImage=null;if(previewUrl)URL.revokeObjectURL(previewUrl);previewUrl=null;resetEdits();countText();$("postType").value="note";setPostType();say("Your "+(type==="image"?"image":type)+" is published.");
  filter="for-you";closeComposer();document.querySelectorAll("[data-feed-filter]").forEach(b=>b.classList.toggle("active",b.dataset.feedFilter===filter));await load(true);
 }catch(err){if(imagePath)await db.storage.from("reader-feed-images").remove([imagePath]);say(err.message||"Your post could not be published.",true);}
 button.disabled=false;if($("postType").value===type)button.textContent=type==="image"?"Publish image":type==="article"?"Publish article":"Publish note";else setPostType();
});
document.querySelectorAll("[data-feed-filter]").forEach(b=>b.addEventListener("click",()=>{filter=b.dataset.feedFilter;document.querySelectorAll("[data-feed-filter]").forEach(x=>x.classList.toggle("active",x===b));load(true);}));
$("refreshFeed").addEventListener("click",()=>load(true));
$("readerStories")?.addEventListener("click",async e=>{const b=e.target.closest("[data-story-post]");if(!b)return;const id=b.dataset.storyPost;filter="for-you";document.querySelectorAll("[data-feed-filter]").forEach(x=>x.classList.toggle("active",x.dataset.feedFilter===filter));if(!document.getElementById("post-"+id)){await load(true);while(!document.getElementById("post-"+id)&&hasMore)await load();}document.getElementById("post-"+id)?.scrollIntoView({behavior:"smooth",block:"center"});});$("loadMorePosts").addEventListener("click",()=>load());
 if("IntersectionObserver" in window){
  const feedPaginationObserver=new IntersectionObserver(entries=>{
   if(entries.some(entry=>entry.isIntersecting)&&hasMore&&!loading)load();
  },{rootMargin:"700px 0px"});
  feedPaginationObserver.observe($("loadMorePosts"));
 }
let pendingEchoPost=null;
function openEchoDialog(id){pendingEchoPost=id;$("echoCommentary").value="";$("echoDialog").hidden=false;$("echoCommentary").focus();}
function closeEchoDialog(){$("echoDialog").hidden=true;pendingEchoPost=null;}
async function submitEcho(withText){if(!user||!pendingEchoPost)return;const commentary=withText?$("echoCommentary").value.trim():"";if(withText&&!commentary){$("echoCommentary").focus();return;}const id=pendingEchoPost,button=withText?$("echoWithTextButton"):$("echoOnlyButton");button.disabled=true;const r=await db.from("reader_feed_echoes").insert({post_id:id,user_id:user.id,commentary:commentary||null});button.disabled=false;if(r.error){say(r.error.message,true);return;}echoedPosts.add(id);closeEchoDialog();say(commentary?"Your Echo with a note has been shared.":"Post echoed.");await load(true);}
$("cancelEchoButton").addEventListener("click",closeEchoDialog);$("echoOnlyButton").addEventListener("click",()=>submitEcho(false));$("echoWithTextButton").addEventListener("click",()=>submitEcho(true));$("echoDialog").addEventListener("click",e=>{if(e.target===$("echoDialog"))closeEchoDialog();});
$("closePostAnalytics").addEventListener("click",()=> $("postAnalyticsDialog").close());$("postAnalyticsDialog").addEventListener("click",e=>{if(e.target===$("postAnalyticsDialog"))$("postAnalyticsDialog").close();});
$("feedPosts").addEventListener("click",async e=>{
 const link=e.target.closest("a[href]");
 if(link){const item=link.closest("[data-post-id]");if(item){try{const u=new URL(link.href);if(["http:","https:"].includes(u.protocol))trackPostEvent(item.dataset.postId,"outbound_click",u.hostname);}catch(_){}}}
 const button=e.target.closest("[data-action]");
 if(!button)return;
 const id=button.dataset.id,action=button.dataset.action,post=cache.find(x=>x.id===id);
 if(action==="like"){
  if(!user){location.href="account.html";return;}
  button.disabled=true;const was=liked.has(id);
  const r=was?await db.from("reader_feed_likes").delete().eq("post_id",id).eq("user_id",user.id):await db.from("reader_feed_likes").insert({post_id:id,user_id:user.id});
  button.disabled=false;if(r.error){say(r.error.message,true);return;}
  was?liked.delete(id):liked.add(id);if(post)post.like_count=Math.max(0,Number(post.like_count||0)+(was?-1:1));
  button.classList.toggle("is-liked",!was);button.innerHTML=feedIcon("like")+'<span>'+(post?.like_count||0)+' Like</span>';
 }else if(action==="comments")await comments(id);
 else if(action==="analytics")await openPostAnalytics(id);
 else if(action==="subscribe"){
  if(!user){location.href="account.html";return;}if(!post)return;
  button.disabled=true;
  const r=await db.rpc("subscribe_to_reader_from_post",{target_creator_id:post.author_id,target_post_id:post.id});
  button.disabled=false;if(r.error){say(r.error.message||"You could not subscribe to this writer.",true);return;}
  creatorSubscriptions.add(post.author_id);
  document.querySelectorAll('[data-action="subscribe"][data-author="'+post.author_id+'"]').forEach(item=>{
   item.classList.add("is-subscribed");item.disabled=true;item.setAttribute("aria-label","Subscribed");
   const label=item.querySelector("span:last-child");if(label)label.textContent="Subscribed";
  });
  say("You are now subscribed to this writer. Their subscriber channel is available in Chat.");
 }else if(action==="save"){
  if(!user){location.href="account.html";return;}const was=savedPosts.has(id);button.disabled=true;
  const r=was?await db.from("reader_feed_saves").delete().eq("post_id",id).eq("user_id",user.id):await db.from("reader_feed_saves").insert({post_id:id,user_id:user.id});
  button.disabled=false;if(r.error){say(r.error.message,true);return;}was?savedPosts.delete(id):savedPosts.add(id);
  button.classList.toggle("is-saved",!was);button.innerHTML=feedIcon("save")+'<span>'+(was?"Save":"Saved")+'</span>';
 }else if(action==="echo"){
  if(!user){location.href="account.html";return;}
  if(echoedPosts.has(id)){button.disabled=true;const r=await db.from("reader_feed_echoes").delete().eq("post_id",id).eq("user_id",user.id);button.disabled=false;if(r.error){say(r.error.message,true);return;}echoedPosts.delete(id);await load(true);}
  else openEchoDialog(id);
 }else if(action==="share"){
  try{const done=await sharePostImage(post);if(done)trackPostEvent(id,"share");}
  catch(error){if(error.name!=="AbortError")say(error.message||"Could not create the share image.",true);}
 }else if(action==="copy-link"){
  const url=new URL("community.html?post="+encodeURIComponent(id)+"#post-"+encodeURIComponent(id),location.href).href;
  try{await navigator.clipboard.writeText(url);say("Post link copied.");}catch(_){say(url);}
  button.closest("details")?.removeAttribute("open");
 }else if(action==="not-interested"){
  notInterested.add(id);
  try{sessionStorage.setItem("vt-home-not-interested",JSON.stringify([...notInterested]));}catch(_){}
  button.closest(".feed-post-card")?.remove();
  rankedFeedItems=rankedFeedItems.filter(item=>item.kind!=="post"||item.post.id!==id);
  say("We will show you fewer posts like this.");
 }
});

$("feedPosts").addEventListener("submit",async e=>{
 const f=e.target.closest(".comment-form");if(!f)return;e.preventDefault();if(!user){location.href="account.html";return;}const body=f.elements.comment.value.trim();if(!body)return;const b=f.querySelector("button");b.disabled=true;const r=await db.from("reader_feed_comments").insert({post_id:f.dataset.post,author_id:user.id,body});b.disabled=false;if(r.error){say(r.error.message,true);return;}f.reset();await comments(f.dataset.post);const p=cache.find(x=>x.id===f.dataset.post);if(p)p.comment_count++;const trigger=document.querySelector('[data-action="comments"][data-id="'+f.dataset.post+'"]');if(trigger)trigger.innerHTML=feedIcon("comment")+"<span>"+p.comment_count+" Comment</span>";
});
(async()=>{
 $("year").textContent=new Date().getFullYear();
 if(!db){$("feedPosts").textContent="Unable to connect to the Home feed.";return;}
 const session=await db.auth.getSession();user=session.data?.session?.user||null;
 if(user){
  const p=await db.from("profiles").select("display_name,avatar_url").eq("id",user.id).maybeSingle();
  $("composerGreeting").textContent="Welcome back, "+(p.data?.display_name||"reader");
  $("composerAvatar").innerHTML=p.data?.avatar_url?'<img src="'+esc(p.data.avatar_url)+'" alt="">':esc(initials(p.data?.display_name));
  $("homeComposerAvatar").innerHTML=p.data?.avatar_url?'<img src="'+esc(p.data.avatar_url)+'" alt="">':esc(initials(p.data?.display_name));
  $("homeProfileAvatar").innerHTML=p.data?.avatar_url?'<img src="'+esc(p.data.avatar_url)+'" alt="">':esc(initials(p.data?.display_name));
  const subs=await db.from("reader_creator_subscriptions").select("creator_id").eq("subscriber_id",user.id).eq("status","active");
  creatorSubscriptions=new Set((subs.data||[]).map(x=>x.creator_id));
 }else{
  $("composerGreeting").textContent="Join the conversation";
  $("homeComposerPrompt").textContent="Sign in to share a thought, a link or a moment…";
  $("postFeedback").textContent="Sign in to publish, like and comment.";
 }
 try{notInterested=new Set(JSON.parse(sessionStorage.getItem("vt-home-not-interested")||"[]"));}catch(_){notInterested=new Set();}
 setPostType();await load(true);
 db.channel("reader-home-live").on("postgres_changes",{event:"INSERT",schema:"public",table:"reader_feed_posts"},()=>load(true)).subscribe();
})();
})();