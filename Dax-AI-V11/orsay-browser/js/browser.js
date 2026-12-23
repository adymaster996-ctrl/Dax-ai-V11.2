(function () {
var address,search,page,homeScreen,browserScreen,listScreen,status,pageLabel;
var historyItems=[],historyIndex=-1,bookmarks=[];
var BK="dax_browser_bookmarks_v1",HK="dax_browser_history_v1";
function byId(id){return document.getElementById(id);}
function readStore(k){try{return JSON.parse(localStorage.getItem(k)||"[]");}catch(e){return [];}}
function saveStore(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
function cleanUrl(v){
 var t=String(v||"").replace(/^\s+|\s+$/g,""); if(!t)return "";
 if(t.indexOf("://")<0 && t.indexOf(" ")>=0)return "https://www.google.com/search?q="+encodeURIComponent(t);
 if(t.indexOf("://")<0)t="https://"+t;
 return /^https?:\/\//i.test(t)?t:"";
}
function setStatus(v){status.innerHTML=v;}
function showHome(){homeScreen.style.display="block";browserScreen.style.display="none";listScreen.style.display="none";setStatus("READY");}
function addHistory(url){if(historyIndex>=0&&historyItems[historyIndex]===url)return;historyItems.push(url);if(historyItems.length>60)historyItems.shift();historyIndex=historyItems.length-1;saveStore(HK,historyItems);}
function navigate(raw,add){
 var url=cleanUrl(raw);if(!url){setStatus("ENTER A VALID WEB ADDRESS");return;}
 address.value=url;pageLabel.innerHTML=url;homeScreen.style.display="none";listScreen.style.display="none";browserScreen.style.display="block";
 byId("frameNotice").style.display="block";setStatus("LOADING");if(add!==false)addHistory(url);page.src=url;
 window.setTimeout(function(){setStatus("BROWSING");},1800);
}
function back(){if(browserScreen.style.display==="none"){showHome();return;}try{page.contentWindow.history.back();setStatus("BACK");}catch(e){if(historyIndex>0){historyIndex--;navigate(historyItems[historyIndex],false);}else showHome();}}
function forward(){if(historyIndex<historyItems.length-1){historyIndex++;navigate(historyItems[historyIndex],false);}else{try{page.contentWindow.history.forward();}catch(e){}}}
function reloadPage(){if(page.src){page.src=page.src;setStatus("RELOADING");}}
function openFull(){if(address.value)window.location.href=cleanUrl(address.value);}
function addBookmark(){var url=address.value,i;if(!url)return;for(i=0;i<bookmarks.length;i++)if(bookmarks[i].url===url){setStatus("ALREADY BOOKMARKED");return;}bookmarks.unshift({url:url});if(bookmarks.length>40)bookmarks.pop();saveStore(BK,bookmarks);setStatus("BOOKMARK SAVED");}
function showList(which){
 var items=which==="history"?historyItems.slice(0).reverse():bookmarks,box=byId("listItems"),i,b;
 box.innerHTML="";byId("listTitle").innerHTML=which==="history"?"Browsing history":"Bookmarks";
 for(i=0;i<items.length;i++){b=document.createElement("button");b.className="list-item";b.type="button";b.innerHTML=(which==="history"?"VISIT ":"OPEN ")+safeText(items[i].url||items[i]);b.setAttribute("data-url",items[i].url||items[i]);b.onclick=function(){navigate(this.getAttribute("data-url"));};box.appendChild(b);}
 if(!items.length)box.innerHTML="<div class='notice'>Nothing saved yet.</div>";
 homeScreen.style.display="none";browserScreen.style.display="none";listScreen.style.display="block";setStatus(which.toUpperCase());
}
function safeText(v){return String(v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function doSearch(){var t=search.value||address.value;if(t)navigate(t.indexOf("://")>=0||/^[a-z0-9.-]+\.[a-z]{2,}/i.test(t)?t:"https://www.google.com/search?q="+encodeURIComponent(t));}
function init(){
 address=byId("address");search=byId("search");page=byId("page");homeScreen=byId("homeScreen");browserScreen=byId("browserScreen");listScreen=byId("listScreen");status=byId("status");pageLabel=byId("pageLabel");
 bookmarks=readStore(BK);historyItems=readStore(HK);historyIndex=historyItems.length-1;
 byId("go").onclick=function(){navigate(address.value);};byId("searchGo").onclick=doSearch;
 byId("back").onclick=back;byId("forward").onclick=forward;byId("reload").onclick=reloadPage;byId("bookmarkCurrent").onclick=addBookmark;byId("home").onclick=showHome;
 byId("bookmarks").onclick=function(){showList("bookmarks");};byId("history").onclick=function(){showList("history");};byId("listClose").onclick=showHome;byId("openFull").onclick=openFull;
 address.onkeydown=function(e){e=e||window.event;if((e.keyCode||e.which)===13)navigate(address.value);};
 search.onkeydown=function(e){e=e||window.event;if((e.keyCode||e.which)===13)doSearch();};
 var buttons=document.getElementsByTagName("button"),i;for(i=0;i<buttons.length;i++)if(buttons[i].getAttribute("data-url"))buttons[i].onclick=function(){navigate(this.getAttribute("data-url"));};
 document.addEventListener("keydown",function(e){var k=e.keyCode||e.which;if(k===27||k===461||k===10009||(k===8&&e.target!==address&&e.target!==search)){if(listScreen.style.display!=="none")showHome();else back();if(e.preventDefault)e.preventDefault();}else if(k===116)reloadPage();},false);
 showHome();search.focus();
}
if(document.addEventListener){if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,false);else init();}else window.onload=init;
}());
