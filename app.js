const toggle=document.getElementById("languageToggle");
const langs=["en","te","hi"],next={en:"తెలుగు",te:"हिन्दी",hi:"English"};
let lang="en",products=[],selected=[];
const tr={empty:{en:"Our first reviewed product list is being prepared. Products appear only after details, seller, price and affiliate approval are checked.",te:"మా మొదటి సమీక్షించిన ఉత్పత్తుల జాబితా సిద్ధమవుతోంది. వివరాలు, విక్రేత, ధర మరియు అఫిలియేట్ అనుమతి తనిఖీ చేసిన తర్వాతే ఉత్పత్తులు కనిపిస్తాయి.",hi:"हमारी पहली जाँची गई उत्पाद सूची तैयार हो रही है। विवरण, विक्रेता, कीमत और एफिलिएट स्वीकृति जाँचने के बाद ही उत्पाद दिखेंगे।"},compare:{en:"Compare",te:"పోల్చండి",hi:"तुलना करें"},add:{en:"Add to compare",te:"పోలికకు జోడించండి",hi:"तुलना में जोड़ें"},remove:{en:"Remove",te:"తొలగించండి",hi:"हटाएँ"},details:{en:"View details",te:"వివరాలు చూడండి",hi:"विवरण देखें"},retailer:{en:"Visit retailer",te:"రిటైలర్‌ను చూడండి",hi:"रिटेलर देखें"},affiliate:{en:"Affiliate disclosure: We may earn a commission from qualifying purchases at no extra cost to you.",te:"అఫిలియేట్ ప్రకటన: అర్హత కలిగిన కొనుగోళ్ల ద్వారా మీకు అదనపు ఖర్చు లేకుండా మాకు కమిషన్ రావచ్చు.",hi:"एफिलिएट खुलासा: योग्य खरीद पर हमें बिना अतिरिक्त लागत के कमीशन मिल सकता है।"}};
const cats={electronics:["Electronics","ఎలక్ట్రానిక్స్","इलेक्ट्रॉनिक्स"],"home-kitchen":["Home & Kitchen","హోమ్ & కిచెన్","होम और किचन"],"smart-home":["Smart home","స్మార్ట్ హోమ్","स्मार्ट होम"],"personal-care":["Personal care","పర్సనల్ కేర్","पर्सनल केयर"],"fashion-lifestyle":["Fashion & Lifestyle","ఫ్యాషన్ & లైఫ్‌స్టైల్","फैशन और लाइफस्टाइल"]};
const L=o=>o?.[lang]||o?.en||"",T=k=>tr[k][lang]||tr[k].en;
function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function price(p){return p?.amount==null?"":new Intl.NumberFormat(lang==="en"?"en-IN":lang==="te"?"te-IN":"hi-IN",{style:"currency",currency:p.currency||"INR",maximumFractionDigits:0}).format(p.amount);}
function setLang(v){lang=v;document.documentElement.lang=v;document.querySelectorAll("[data-en][data-te][data-hi]").forEach(e=>e.textContent=e.dataset[v]);toggle.textContent=next[v];render();}
toggle.addEventListener("click",()=>setLang(langs[(langs.indexOf(lang)+1)%3]));
document.getElementById("year").textContent=new Date().getFullYear();
const grid=document.getElementById("productGrid"),search=document.getElementById("productSearch"),category=document.getElementById("categorySelect"),sort=document.getElementById("sortSelect"),bar=document.getElementById("compareBar"),dialog=document.getElementById("productDialog"),body=document.getElementById("dialogBody");
function render(){
 if(!grid)return;
 let list=products.filter(p=>p.status==="approved"&&(category.value==="all"||p.category===category.value));
 const q=search.value.trim().toLowerCase();if(q)list=list.filter(p=>[p.brand,...Object.values(p.name||{}),...Object.values(p.description||{})].join(" ").toLowerCase().includes(q));
 if(sort.value==="price-low")list.sort((a,b)=>(a.price?.amount??Infinity)-(b.price?.amount??Infinity));
 if(sort.value==="price-high")list.sort((a,b)=>(b.price?.amount??-Infinity)-(a.price?.amount??-Infinity));
 if(sort.value==="recent")list.sort((a,b)=>(b.verifiedAt||"").localeCompare(a.verifiedAt||""));
 grid.innerHTML=list.length?list.map(p=>'<article class="product-card"><div class="product-visual">'+(p.imageUrl?'<img loading="lazy" src="'+esc(p.imageUrl)+'" alt="'+esc(L(p.name))+'" onerror="this.remove()">':'<div class="product-placeholder">✦</div>')+'</div><div class="product-card-body><small>'+esc(cats[p.category]?.[langs.indexOf(lang)]||p.category)+'</small><h3>'+esc(L(p.name))+'</h3><p>'+esc(L(p.description))+'</p>'+(price(p.price)?'<strong class="product-price">'+esc(price(p.price))+'</strong><small>Checked: '+esc(p.price.checkedAt||"")+'</small>':"")+'<div class="product-actions"><button class="secondary-button" data-detail="'+esc(p.id)+'">'+T("details")+'</button><button class="compare-toggle" data-pick="'+esc(p.id)+'">'+T(selected.includes(p.id)?"remove":"add")+'</button></div></div></article>').join(""):'<div class="catalog-empty"><b>'+(q?"No approved products found":"")+'</b><p>'+T("empty")+'</p></div>';
 grid.querySelectorAll("[data-detail]").forEach(b=>b.onclick=()=>details(b.dataset.detail));grid.querySelectorAll("[data-pick]").forEach(b=>b.onclick=()=>pick(b.dataset.pick));
 bar.hidden=!selected.length;document.getElementById("compareCount").textContent=selected.length+" selected";
}
function details(id){const p=products.find(x=>x.id===id&&x.status==="approved");if(!p)return;body.innerHTML='<h2 id="dialogTitle">'+esc(L(p.name))+'</h2><p>'+esc(L(p.description))+'</p><h3>Specifications</h3><table class="spec-table">'+Object.entries(p.specifications||{}).map(([k,v])=>'<tr><th>'+esc(k)+'</th><td>'+esc(v)+'</td></tr>').join("")+'</table><h3>Advantages</h3><ul>'+(p.pros||[]).map(x=>'<li>'+esc(L(x))+'</li>').join("")+'</ul><h3>Trade-offs</h3><ul>'+(p.cons||[]).map(x=>'<li>'+esc(L(x))+'</li>').join("")+'</ul><p class="affiliate-note">'+T("affiliate")+'</p>'+(p.affiliateUrl?'<a class="cta" target="_blank" rel="sponsored nofollow noopener" href="'+esc(p.affiliateUrl)+'">'+T("retailer")+'</a>':"");dialog.hidden=false;}
function pick(id){if(selected.includes(id))selected=selected.filter(x=>x!==id);else if(selected.length<3)selected.push(id);else alert("Compare up to three products.");render();}
function compare(){const chosen=products.filter(p=>selected.includes(p.id)&&p.status==="approved");body.innerHTML='<h2 id="dialogTitle">'+T("compare")+'</h2><div class="comparison-wrap"><table class="comparison-table"><tr><th>Product</th>'+chosen.map(p=>'<th>'+esc(L(p.name))+'</th>').join("")+'</tr><tr><th>Price</th>'+chosen.map(p=>'<td>'+esc(price(p.price)||"Not verified")+'</td>').join("")+'</tr><tr><th>Description</th>'+chosen.map(p=>'<td>'+esc(L(p.description))+'</td>').join("")+'</tr></table></div>';dialog.hidden=false;}
search.oninput=render;category.onchange=render;sort.onchange=render;
document.querySelectorAll(".category-filter").forEach(b=>b.onclick=()=>{category.value=b.dataset.category;render();document.getElementById("products").scrollIntoView({behavior:"smooth"});});
document.getElementById("compareOpen").onclick=compare;document.getElementById("compareClear").onclick=()=>{selected=[];render();};document.getElementById("dialogClose").onclick=()=>dialog.hidden=true;dialog.onclick=e=>{if(e.target===dialog)dialog.hidden=true;};
async function loadCatalogue(){
 const cfg=window.SMARTBUY_SUPABASE||{};
 if(!cfg.url||!cfg.anonKey||cfg.anonKey.includes("YOUR_")||!window.supabase){products=[];render();return;}
 const client=window.supabase.createClient(cfg.url,cfg.anonKey);
 const {data,error}=await client.from("products").select("id,category_id,brand,model,image_url,product_translations(language,name,description,pros,cons,specifications),product_prices(amount,currency,checked_at,seller),affiliate_links(url,status)").eq("status","approved");
 if(error){console.error("SmartBuy catalogue:",error.message);products=[];render();return;}
 products=(data||[]).map(p=>{
  const translations={};(p.product_translations||[]).forEach(t=>{translations[t.language]={name:t.name,description:t.description,pros:t.pros||[],cons:t.cons||[],specifications:t.specifications||{}};});
  const pick=k=>Object.fromEntries(["en","te","hi"].map(l=>[l,translations[l]?.[k]||translations.en?.[k]||""]));
  const current=(p.product_prices||[]).sort((a,b)=>b.checked_at.localeCompare(a.checked_at))[0];
  const link=(p.affiliate_links||[]).find(x=>x.status==="approved");
  return {id:p.id,category:p.category_id,brand:p.brand,name:pick("name"),description:pick("description"),pros:(translations.en?.pros||[]).map((_,i)=>({en:translations.en?.pros?.[i]||"",te:translations.te?.pros?.[i]||translations.en?.pros?.[i]||"",hi:translations.hi?.pros?.[i]||translations.en?.pros?.[i]||""})),cons:(translations.en?.cons||[]).map((_,i)=>({en:translations.en?.cons?.[i]||"",te:translations.te?.cons?.[i]||translations.en?.cons?.[i]||"",hi:translations.hi?.cons?.[i]||translations.en?.cons?.[i]||""})),specifications:translations.en?.specifications||{},price:current?{amount:current.amount,currency:current.currency,checkedAt:current.checked_at}:null,affiliateUrl:link?.url||null,status:"approved",imageUrl:p.image_url};
 });
 render();
}
loadCatalogue();
