(()=>{"use strict";
const db=window.supabase?.createClient("https://qnnmbngxunmjerpeoxrr.supabase.co","sb_publishable_S2_edmXWLvlB4P5Pyr-hDg_JLnP0F67"),$=id=>document.getElementById(id);
let user=null,profile={},onboardingMode=false,officialFollowReady=false,usernameCheckTimer=null,locationData={countries:[],nigeria:null};const OFFICIAL_READER_ID="70c70f60-5e28-42bd-9054-5077dc2ce27f",USERNAME_PATTERN=/^[a-z0-9][a-z0-9_-]{2,23}$/;
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const status=(id,msg,bad=false)=>{const n=$(id);n.textContent=msg;n.style.color=bad?"#a24840":"#287354";};
document.querySelectorAll("[data-settings-tab]").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll("[data-settings-tab]").forEach(x=>x.classList.toggle("active",x===b));document.querySelectorAll("[data-settings-panel]").forEach(x=>x.hidden=x.dataset.settingsPanel!==b.dataset.settingsTab);}));
function setLocationOptions(select,values,placeholder,selectedValue){
 select.replaceChildren(new Option(placeholder,""));
 values.forEach(value=>select.add(new Option(value,value)));
 const wanted=String(selectedValue||"").trim().toLowerCase();
 const match=values.find(value=>String(value).trim().toLowerCase()===wanted);
 select.value=match||"";
 select.disabled=values.length===0;
}
async function initLocationSelectors(){
 const statusNode=$("locationLookupStatus");
 try{
  const [countryResponse,nigeriaResponse]=await Promise.all([
   fetch("assets/data/countries-iso.json",{cache:"force-cache"}),
   fetch("assets/data/nigeria-lga-by-state.json",{cache:"force-cache"})
  ]);
  if(!countryResponse.ok||!nigeriaResponse.ok)throw new Error("Location data could not be loaded.");
  const [countries,nigeria]=await Promise.all([countryResponse.json(),nigeriaResponse.json()]);
  if(!Array.isArray(countries)||!countries.length||!Array.isArray(nigeria.states)||!nigeria.lgas)throw new Error("Location data is incomplete.");
  locationData={countries,nigeria};
  const countrySelect=$("settingCountry");
  countrySelect.replaceChildren(new Option("Choose your country",""));
  countries.forEach(country=>countrySelect.add(new Option(country.name,country.code)));
  const wantedCode=String(profile.country_code||"").toUpperCase();
  const legacyName=String(profile.country||"").trim().toLowerCase();
  const existing=countries.find(country=>country.code===wantedCode||country.name.toLowerCase()===legacyName);
  countrySelect.value=existing?.code||"";
  countrySelect.addEventListener("change",()=>updateCountryRegions("",""));
  $("settingRegion").addEventListener("change",()=>updateNigeriaLgas(""));
  await updateCountryRegions(profile.region||"",profile.local_government_area||"");
  statusNode.textContent="";
 }catch(error){
  $("settingCountry").disabled=true;
  statusNode.textContent="Country options are unavailable right now. Refresh this page to load the verified list before continuing.";
  statusNode.style.color="#a24840";
  throw error;
 }
}
async function updateCountryRegions(previousRegion="",previousLga=""){
 const code=$("settingCountry").value;
 const country=locationData.countries.find(item=>item.code===code);
 const regionSelect=$("settingRegion"),regionOther=$("settingRegionOther"),lgaWrap=$("settingNigeriaLgaWrap"),lgaSelect=$("settingLga");
 const statusNode=$("locationLookupStatus");
 regionSelect.replaceChildren(new Option("Choose a country first",""));
 regionSelect.hidden=false;regionSelect.disabled=true;regionSelect.required=true;
 regionOther.hidden=true;regionOther.required=false;regionOther.value="";
 lgaWrap.hidden=true;lgaSelect.required=false;lgaSelect.disabled=true;lgaSelect.replaceChildren(new Option("Choose a state first",""));
 if(!country)return;
 if(code==="NG"){
  const states=locationData.nigeria.states;
  setLocationOptions(regionSelect,states,"Choose a state",previousRegion);
  regionSelect.required=true;
  lgaWrap.hidden=false;
  lgaSelect.required=true;
  await updateNigeriaLgas(previousLga);
  if(statusNode)statusNode.textContent="";
  return;
 }
 try{
  const response=await fetch("https://countriesnow.space/api/v0.1/countries/states/q?country="+encodeURIComponent(country.name),{headers:{Accept:"application/json"}});
  if(!response.ok)throw new Error("State list service returned an error.");
  const result=await response.json();
  const states=!result.error&&Array.isArray(result.data?.states)?result.data.states.map(item=>typeof item==="string"?item:item?.name).filter(Boolean):[];
  if(states.length){
   setLocationOptions(regionSelect,states.sort((a,b)=>a.localeCompare(b)),"Choose a state or region",previousRegion);
   regionSelect.required=true;
   regionSelect.hidden=false;
   regionOther.hidden=true;
   regionOther.required=false;
   if(statusNode)statusNode.textContent="";
  }else{
   regionSelect.hidden=true;regionSelect.required=false;regionSelect.disabled=true;
   regionOther.hidden=false;regionOther.required=true;regionOther.value=previousRegion||"";
   if(statusNode)statusNode.textContent="This country has no published region list. Enter your state or region manually.";
  }
 }catch(error){
  regionSelect.hidden=true;regionSelect.required=false;regionSelect.disabled=true;
  regionOther.hidden=false;regionOther.required=true;regionOther.value=previousRegion||"";
  if(statusNode)statusNode.textContent="The region list is temporarily unavailable. You can enter your state or region manually.";
 }
}
async function updateNigeriaLgas(selectedLga=""){
 const state=$("settingRegion").value;
 const lgaSelect=$("settingLga");
 const values=locationData.nigeria?.lgas?.[state]||[];
 setLocationOptions(lgaSelect,values,"Choose a Local Government Area",selectedLga);
 lgaSelect.required=true;
 lgaSelect.disabled=!values.length;
 if(!values.length&&state){
  const statusNode=$("locationLookupStatus");
  statusNode.textContent="We could not find the Local Government Areas for this state. Choose another state or refresh the page.";
  statusNode.style.color="#a24840";
 }
}
async function init(){if(!db){location.href="account.html";return;}const {data:{session}}=await db.auth.getSession();user=session?.user;if(!user){location.href="account.html";return;}
 $("accountEmail").textContent=user.email||"Not available";$("backToProfile").href="profile.html?id="+user.id;
 const [p,v]=await Promise.all([db.from("profiles").select("display_name,username,profile_completed,avatar_url,cover_url,bio,location,website_url,reading_interests,profession,education,city,country,country_code,region,local_government_area,postal_code,favourite_genres,currently_reading,favourite_quote,official_follow_prompt_dismissed_at").eq("id",user.id).maybeSingle(),db.from("reader_profile_privacy").select("*").eq("user_id",user.id).maybeSingle()]);
 if(p.error)throw p.error;profile=p.data||{};onboardingMode=profile.profile_completed!==true||!profile.country_code||!profile.region||!profile.city||(profile.country_code==="NG"&&!profile.local_government_area);renderOnboardingState();
 $("settingUsername").value=profile.username||"";$("settingName").value=profile.display_name||user.user_metadata?.display_name||"";$("settingBio").value=profile.bio||"";$("settingLocation").value=profile.location||"";$("settingWebsite").value=profile.website_url||"";$("settingInterests").value=profile.reading_interests||"";$("settingProfession").value=profile.profession||"";$("settingEducation").value=profile.education||"";$("settingCity").value=profile.city||"";$("settingPostalCode").value=profile.postal_code||"";$("settingGenres").value=profile.favourite_genres||"";$("settingCurrentlyReading").value=profile.currently_reading||"";$("settingQuote").value=profile.favourite_quote||"";await initLocationSelectors();
 $("avatarPreview").innerHTML=profile.avatar_url?'<img src="'+profile.avatar_url+'" alt="">':(profile.display_name||"V").slice(0,1).toUpperCase();
 if(profile.cover_url)$("coverPreview").style.backgroundImage='linear-gradient(90deg,#092e2555,#092e2500),url("'+profile.cover_url+'")';
 const privacy=v.data||{};$("settingProfileVisibility").value=privacy.profile_visibility||"community";$("settingReadingVisibility").value=privacy.reading_activity_visibility||"community";$("settingFavouritesVisibility").value=privacy.favourites_visibility||"community";$("settingSavedVisibility").value=privacy.saved_collections_visibility||"community";$("settingFavouriteBooksVisibility").value=privacy.favourite_books_visibility||"community";$("settingRecommendationsVisibility").value=privacy.recommendations_visibility||"community";$("settingMessageRequests").checked=privacy.allow_message_requests!==false;$("settingShareProfileVisits").checked=privacy.share_profile_visits===true;
 $("settingUsername").addEventListener("input",scheduleUsernameCheck);if(profile.username){setUsernameStatus("Your username is reserved for this account.","available");}else{setUsernameStatus("Choose a username to check availability.","");}$("officialFollowContinue").addEventListener("click",()=>ensureOfficialFollow(false));$("officialFollowSkip").addEventListener("click",()=>ensureOfficialFollow(false));$("avatarFile").addEventListener("change",e=>uploadImage(e.target.files[0],"avatar"));$("coverFile").addEventListener("change",e=>uploadImage(e.target.files[0],"cover"));
 $("profileSettingsForm").addEventListener("submit",saveProfile);$("privacySettingsForm").addEventListener("submit",savePrivacy);$("profileBookForm").addEventListener("submit",addProfileBook);$("profileReaderRecommendationForm").addEventListener("submit",addReaderRecommendation);$("profileBooksList").addEventListener("click",removeProfileItem);$("profileRecommendationsList").addEventListener("click",removeProfileItem);await loadProfileLibrary();$("passwordSettingsForm").addEventListener("submit",savePassword);$("settingsSignOut").addEventListener("click",signOut);
}
function setUsernameStatus(message,state){const node=$("usernameAvailability");if(!node)return;node.textContent=message;node.dataset.state=state||"";}
async function checkUsernameAvailability(value){const candidate=String(value||"").trim().toLowerCase();if(!USERNAME_PATTERN.test(candidate)){setUsernameStatus("Use 3–24 characters: lowercase letters, numbers, underscores or hyphens. Start with a letter or number.","invalid");return false;}const result=await db.rpc("is_reader_username_available",{candidate});if(result.error){setUsernameStatus("We could not verify availability. Please try again.","invalid");throw result.error;}const available=result.data===true;setUsernameStatus(available?"@"+candidate+" is available.":"That username is already taken or reserved. Choose another one.",available?"available":"taken");return available;}
function scheduleUsernameCheck(){clearTimeout(usernameCheckTimer);const candidate=$("settingUsername").value.trim().toLowerCase();$("settingUsername").value=candidate;if(!candidate){setUsernameStatus("Choose a username to check availability.","");return;}setUsernameStatus("Checking username availability…","checking");usernameCheckTimer=setTimeout(()=>checkUsernameAvailability(candidate).catch(()=>{}),450);}
function renderOnboardingState(){
 if(!onboardingMode)return;
 document.body.classList.add("onboarding-mode");
 $("onboardingIntro").hidden=false;
 const isOfficialAccount=user?.id===OFFICIAL_READER_ID;
 const dismissed=!!profile.official_follow_prompt_dismissed_at;
 $("officialFollowCard").hidden=isOfficialAccount||dismissed;
 if(isOfficialAccount||dismissed)officialFollowReady=true;
 $("backToProfile").hidden=true;
 document.querySelectorAll("[data-settings-tab]").forEach(button=>{if(button.dataset.settingsTab!=="profile")button.hidden=true;});
 document.querySelectorAll("[data-settings-panel]").forEach(panel=>{panel.hidden=panel.dataset.settingsPanel!=="profile";});
}
async function ensureOfficialFollow(silent=false){
 if(!user)return false;
 if(user.id!==OFFICIAL_READER_ID){
  const follow=await db.rpc("set_reader_follow",{target_user_id:OFFICIAL_READER_ID,should_follow:true});
  if(follow.error){
   if(!silent)status("officialFollowStatus","We could not confirm the official follow. Please try again.",true);
   throw follow.error;
  }
  if(follow.data!==true)throw new Error("The official Voiceoftaade follow could not be confirmed.");
 }
 const dismissedAt=profile.official_follow_prompt_dismissed_at||new Date().toISOString();
 const saved=await db.from("profiles").update({official_follow_prompt_dismissed_at:dismissedAt}).eq("id",user.id);
 if(saved.error)throw saved.error;
 profile.official_follow_prompt_dismissed_at=dismissedAt;
 officialFollowReady=true;
 $("officialFollowCard").hidden=true;
 $("officialFollowContinue").disabled=true;
 $("officialFollowSkip").disabled=true;
 if(!silent){
  status("officialFollowStatus",user.id===OFFICIAL_READER_ID?"Your official account does not need to follow itself.":"You are connected to Voiceoftaade. This prompt will not appear again.");
  $("profileSettingsForm").scrollIntoView({behavior:"smooth",block:"start"});
  $("settingUsername").focus({preventScroll:true});
 }
 return true;
}
async function uploadImage(file,kind){if(!file)return;if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>2*1024*1024){status("profileSaveStatus","Choose a JPG, PNG or WebP image smaller than 2 MB.",true);return;}const ext=file.type==="image/png"?"png":file.type==="image/webp"?"webp":"jpg",path=user.id+"/"+kind+"-"+Date.now()+"."+ext;status("profileSaveStatus","Uploading "+kind+"…");const up=await db.storage.from("reader-avatars").upload(path,file,{contentType:file.type,upsert:true});if(up.error){status("profileSaveStatus",up.error.message,true);return;}const url=db.storage.from("reader-avatars").getPublicUrl(path).data.publicUrl;const patch=kind==="avatar"?{avatar_url:url}:{cover_url:url};const save=await db.from("profiles").update(patch).eq("id",user.id);if(save.error){status("profileSaveStatus",save.error.message,true);return;}profile={...profile,...patch};if(kind==="avatar")$("avatarPreview").innerHTML='<img src="'+url+'" alt="">';else $("coverPreview").style.backgroundImage='linear-gradient(90deg,#092e2555,#092e2500),url("'+url+'")';status("profileSaveStatus",kind==="avatar"?"Profile photo updated.":"Cover photo updated.");}
async function loadProfileLibrary(){
 const [books,recs]=await Promise.all([db.from("reader_profile_books").select("*").eq("user_id",user.id).order("created_at",{ascending:false}),db.from("reader_profile_recommendations").select("*").eq("user_id",user.id).order("created_at",{ascending:false})]);
 const bookRows=books.data||[];$("profileBooksList").innerHTML=books.error?'<p class="settings-note">Books could not be loaded: '+esc(books.error.message)+'</p>':bookRows.length?bookRows.map(x=>'<article class="settings-library-item"><div><strong>'+esc(x.book_title)+'</strong><small>'+esc(x.book_author||"Author not added")+' · '+(x.item_type==="favourite"?"Favourite book":"Book recommendation")+'</small>'+(x.note?'<p>'+esc(x.note)+'</p>':"")+(x.book_url?'<small><a href="'+esc(x.book_url)+'" target="_blank" rel="noopener noreferrer">Open book link</a></small>':"")+'</div><button type="button" data-remove-book="'+x.id+'">Remove</button></article>').join(""):'<p class="settings-note">No books added yet.</p>';
 const recRows=recs.data||[];const cards=await Promise.all(recRows.map(async x=>{const r=await db.rpc("get_public_reader_profile_card",{target_user_id:x.recommended_user_id});const p=Array.isArray(r.data)?r.data[0]:r.data;return {...x,profile:p};}));
 $("profileRecommendationsList").innerHTML=recs.error?'<p class="settings-note">Recommendations could not be loaded: '+esc(recs.error.message)+'</p>':cards.length?cards.map(x=>'<article class="settings-library-item"><div><strong>'+esc(x.profile?.display_name||"Voiceoftaade reader")+'</strong><small>Recommended reader</small>'+(x.note?'<p>'+esc(x.note)+'</p>':"")+'</div><button type="button" data-remove-reader-recommendation="'+x.id+'">Remove</button></article>').join(""):'<p class="settings-note">No reader recommendations yet.</p>';
}
async function addProfileBook(e){
 e.preventDefault();const title=$("profileBookTitle").value.trim();if(!title)return;
 const bookUrl=$("profileBookUrl").value.trim();if(bookUrl&&!/^https?:\/\//i.test(bookUrl)){status("profileBookStatus","Use a secure http or https book link.",true);return;}const payload={user_id:user.id,item_type:$("profileBookType").value,book_title:title,book_author:$("profileBookAuthor").value.trim(),book_url:bookUrl||null,note:$("profileBookNote").value.trim()};
 const r=await db.from("reader_profile_books").insert(payload);if(r.error){status("profileBookStatus",r.error.message,true);return;}
 e.target.reset();status("profileBookStatus","Book added to your profile.");await loadProfileLibrary();
}
async function addReaderRecommendation(e){
 e.preventDefault();const raw=$("recommendedReaderInput").value.trim();let id=raw;
 try{const u=new URL(raw);id=u.searchParams.get("id")||u.pathname.split("/").filter(Boolean).pop()||raw;}catch(_){}
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)){status("profileReaderRecommendationStatus","Paste a valid Voiceoftaade profile link or profile ID.",true);return;}
 const check=await db.rpc("get_public_reader_profile_card",{target_user_id:id});const p=Array.isArray(check.data)?check.data[0]:check.data;
 if(check.error||!p?.id){status("profileReaderRecommendationStatus","That reader profile could not be found or is not visible to you.",true);return;}
 const r=await db.from("reader_profile_recommendations").insert({user_id:user.id,recommended_user_id:id,note:$("recommendedReaderNote").value.trim()});
 if(r.error){status("profileReaderRecommendationStatus",r.error.message,true);return;}
 e.target.reset();status("profileReaderRecommendationStatus","Reader recommendation added.");await loadProfileLibrary();
}
async function removeProfileItem(e){
 const b=e.target.closest("[data-remove-book],[data-remove-reader-recommendation]");if(!b)return;
 const isBook=!!b.dataset.removeBook,table=isBook?"reader_profile_books":"reader_profile_recommendations",id=isBook?b.dataset.removeBook:b.dataset.removeReaderRecommendation;
 b.disabled=true;const r=await db.from(table).delete().eq("id",id).eq("user_id",user.id);if(r.error){status(isBook?"profileBookStatus":"profileReaderRecommendationStatus",r.error.message,true);b.disabled=false;return;}await loadProfileLibrary();
}
async function saveProfile(e){
 e.preventDefault();
 const country=locationData.countries.find(item=>item.code===$("settingCountry").value);
 const region=$("settingRegion").hidden?$("settingRegionOther").value.trim():$("settingRegion").value.trim();
 const lga=$("settingCountry").value==="NG"?$("settingLga").value.trim():"";
 const payload={
  username:$("settingUsername").value.trim().toLowerCase(),
  display_name:$("settingName").value.trim(),
  bio:$("settingBio").value.trim(),
  location:$("settingLocation").value.trim(),
  website_url:$("settingWebsite").value.trim(),
  reading_interests:$("settingInterests").value.trim(),
  profession:$("settingProfession").value.trim(),
  education:$("settingEducation").value.trim(),
  city:$("settingCity").value.trim(),
  country:country?.name||"",
  country_code:country?.code||"",
  region,
  local_government_area:lga||null,
  postal_code:$("settingPostalCode").value.trim()||null,
  favourite_genres:$("settingGenres").value.trim(),
  currently_reading:$("settingCurrentlyReading").value.trim(),
  favourite_quote:$("settingQuote").value.trim(),
  profile_completed:true,
  updated_at:new Date().toISOString()
 };
 if(!payload.display_name){status("profileSaveStatus","Add a display name.",true);return;}
 if(!payload.location||!payload.education||!payload.city){status("profileSaveStatus","Location, education and city are required to complete your reader profile.",true);return;}
 if(!payload.country_code){status("profileSaveStatus","Choose a country from the country list.",true);$("settingCountry").focus();return;}
 if(!payload.region){status("profileSaveStatus","Choose or enter your state, province or region.",true);$("settingRegion").hidden?$("settingRegionOther").focus():$("settingRegion").focus();return;}
 if(payload.country_code==="NG"&&!payload.local_government_area){status("profileSaveStatus","Choose your Local Government Area for Nigeria.",true);$("settingLga").focus();return;}
 if(!USERNAME_PATTERN.test(payload.username)){status("profileSaveStatus","Choose a valid username before saving.",true);return;}
 try{
  if(!await checkUsernameAvailability(payload.username)){status("profileSaveStatus","That username is unavailable. Choose another one.",true);return;}
  await ensureOfficialFollow(true);
 }catch(error){status("profileSaveStatus",error.message||"We could not verify your username or official follow. Please try again.",true);return;}
 const r=await db.from("profiles").upsert({id:user.id,...payload},{onConflict:"id"});
 if(r.error){status("profileSaveStatus",r.error.message,true);return;}
 profile={...profile,...payload};
 const metaSync=await db.auth.updateUser({data:{display_name:payload.display_name}});
 if(metaSync.error)console.warn("Profile saved; sign-in display-name fallback could not be refreshed:",metaSync.error.message);
 if(onboardingMode){status("profileSaveStatus","Your reader identity is ready. Opening your profile…");location.href="profile.html?id="+encodeURIComponent(user.id);return;}
 status("profileSaveStatus","Profile changes saved. Your reader details are updated.");
}
async function savePrivacy(e){e.preventDefault();const payload={user_id:user.id,profile_visibility:$("settingProfileVisibility").value,reading_activity_visibility:$("settingReadingVisibility").value,favourites_visibility:$("settingFavouritesVisibility").value,saved_collections_visibility:$("settingSavedVisibility").value,favourite_books_visibility:$("settingFavouriteBooksVisibility").value,recommendations_visibility:$("settingRecommendationsVisibility").value,allow_message_requests:$("settingMessageRequests").checked,share_profile_visits:$("settingShareProfileVisits").checked,updated_at:new Date().toISOString()};const r=await db.from("reader_profile_privacy").upsert(payload,{onConflict:"user_id"});if(r.error){status("privacySaveStatus",r.error.message,true);return;}status("privacySaveStatus","Privacy settings saved.");}
async function savePassword(e){e.preventDefault();const p=$("newPassword").value,c=$("confirmPassword").value;if(p.length<8||p!==c){status("passwordSaveStatus",p!==c?"The passwords do not match.":"Use at least 8 characters.",true);return;}const r=await db.auth.updateUser({password:p});if(r.error){status("passwordSaveStatus",r.error.message,true);return;}e.target.reset();status("passwordSaveStatus","Password updated successfully.");}
async function signOut(){const r=await db.auth.signOut();if(r.error){status("passwordSaveStatus",r.error.message,true);return;}location.href="account.html";}
init().catch(e=>{console.error(e);status("profileSaveStatus",e.message||"Settings could not be loaded.",true);});
})();