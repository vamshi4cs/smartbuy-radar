(function(){
const cfg=window.SMARTBUY_SUPABASE||{};
const configured=cfg.url&&cfg.url.startsWith("https://")&&cfg.anonKey&&!cfg.anonKey.includes("YOUR_");
const warning=document.getElementById("setupWarning"),login=document.getElementById("loginPanel"),app=document.getElementById("appPanel");
if(!configured||!window.supabase){warning.hidden=false;return;}
warning.hidden=true;login.hidden=false;
const db=window.supabase.createClient(cfg.url,cfg.anonKey);
const $=id=>document.getElementById(id);
const say=(id,s)=>$(id).textContent=s;
async function loadProducts(){
 const {data,error}=await db.from("products").select("id,slug,brand,status,category_id,created_at,product_translations(language,name),product_prices(amount,seller,checked_at),affiliate_links(id,status,retailer)").order("created_at",{ascending:false});
 if(error){$("productList").textContent=error.message;return;}
 if(!data.length){$("productList").textContent="No products yet.";return;}
 const table=document.createElement("table");table.className="admin-list";
 const head=document.createElement("thead");head.innerHTML="<tr><th>Product</th><th>Category</th><th>Status</th><th>Actions</th></tr>";table.append(head);
 const tbody=document.createElement("tbody");
 data.forEach(p=>{
  const row=document.createElement("tr"),names=(p.product_translations||[]).map(t=>t.name+" ("+t.language+")").join(" · ");
  const name=document.createElement("td");name.textContent=names||p.slug;row.append(name);
  const cat=document.createElement("td");cat.textContent=p.category_id;row.append(cat);
  const status=document.createElement("td");status.textContent=p.status;row.append(status);
  const actions=document.createElement("td");
  if(p.status!=="approved"){const approve=document.createElement("button");approve.className="secondary-button";approve.textContent="Approve product";approve.onclick=()=>approveProduct(p.id);actions.append(approve);}
  (p.affiliate_links||[]).filter(l=>l.status==="pending").forEach(l=>{const b=document.createElement("button");b.className="secondary-button";b.textContent="Approve affiliate link";b.onclick=()=>approveAffiliateLink(l.id);actions.append(b);});const archive=document.createElement("button");archive.className="secondary-button";archive.textContent="Archive";archive.onclick=()=>archiveProduct(p.id);actions.append(archive);
  row.append(actions);tbody.append(row);
 });
 table.append(tbody);$("productList").replaceChildren(table);
}
async function approveProduct(id){
 const {data:userData}=await db.auth.getUser();
 const {error}=await db.from("products").update({status:"approved",approved_by:userData.user.id,approved_at:new Date().toISOString()}).eq("id",id);
 if(error){say("formMessage",error.message);return;}
 say("formMessage","Product approved. Affiliate links remain pending until separately reviewed and approved.");
 loadProducts();
}
async function approveAffiliateLink(id){const {data:user}=await db.auth.getUser();const {error}=await db.from("affiliate_links").update({status:"approved",approved_by:user.user.id,approved_at:new Date().toISOString()}).eq("id",id);if(error){say("formMessage",error.message);return;}say("formMessage","Affiliate link approved.");loadProducts();}
async function archiveProduct(id){const {error}=await db.from("products").update({status:"archived"}).eq("id",id);if(error){say("formMessage",error.message);return;}loadProducts();}
$("loginForm").addEventListener("submit",async e=>{
 e.preventDefault();say("loginMessage","Signing in…");
 const {error}=await db.auth.signInWithPassword({email:$("email").value,password:$("password").value});
 if(error){say("loginMessage",error.message);return;}
 login.hidden=true;app.hidden=false;loadProducts();loadOps();
});
$("logout").addEventListener("click",async()=>{await db.auth.signOut();app.hidden=true;login.hidden=false;});
$("productForm").addEventListener("submit",async e=>{
 e.preventDefault();say("formMessage","Saving draft…");
 const {data:auth,error:authError}=await db.auth.getUser();
 if(authError||!auth.user){say("formMessage","Your session expired. Sign in again.");return;}
 const slug=$("nameEn").value.trim().toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")+"-"+Date.now().toString(36);
 const {data:p,error}=await db.from("products").insert({slug,category_id:$("category").value,brand:$("brand").value||null,model:$("model").value||null,image_url:$("imageUrl").value||null,created_by:auth.user.id,status:"draft"}).select().single();
 if(error){say("formMessage",error.message);return;}
 const translations=[["en","nameEn","descEn"],["te","nameTe","descTe"],["hi","nameHi","descHi"]].map(([language,n,d])=>({product_id:p.id,language,name:$(n).value.trim(),description:$(d).value.trim(),short_description:$(d).value.trim().slice(0,180)}));
 const t=await db.from("product_translations").insert(translations);
 if(t.error){say("formMessage","Product created but translations failed: "+t.error.message);return;}
 const price=await db.from("product_prices").insert({product_id:p.id,amount:Number($("price").value),currency:"INR",seller:$("seller").value.trim(),source_url:$("sourceUrl").value.trim(),checked_by:auth.user.id});
 if(price.error){say("formMessage","Product and translations saved; price save failed: "+price.error.message);return;}
 if($("affiliateUrl").value.trim()){
  const link=await db.from("affiliate_links").insert({product_id:p.id,retailer:$("retailer").value.trim()||$("seller").value.trim(),url:$("affiliateUrl").value.trim(),status:"pending"});
  if(link.error){say("formMessage","Product saved; affiliate link save failed: "+link.error.message);return;}
 }
 e.target.reset();say("formMessage","Draft saved. Verify all three translations, price, seller and terms before approving.");loadProducts();
});

// Bulk CSV import. All imported rows remain drafts; no affiliate links are created.
function parseCsv(text){
 const rows=[];let row=[],field="",quoted=false;
 for(let i=0;i<text.length;i++){const c=text[i],n=text[i+1];
  if(quoted){if(c==='"'&&n==='"'){field+='"';i++;}else if(c==='"'){quoted=false;}else field+=c;}
  else if(c==='"'){quoted=true;}else if(c===","){row.push(field);field="";}else if(c==="\\n"||c==="\\r"){if(c==="\\r"&&n==="\\n")i++;row.push(field);if(row.some(v=>v.trim()))rows.push(row);row=[];field="";}else field+=c;
 }
 if(quoted)throw new Error("CSV contains an unclosed quoted field.");
 row.push(field);if(row.some(v=>v.trim()))rows.push(row);
 if(!rows.length)throw new Error("CSV is empty.");
 const headers=rows.shift().map(x=>x.trim().replace(/^\\uFEFF/,""));
 return rows.map((cells,index)=>{const obj={};headers.forEach((h,i)=>obj[h]=(cells[i]||"").trim());obj.__row=index+2;return obj;});
}
$("bulkImportForm")?.addEventListener("submit",async e=>{
 e.preventDefault();const status=$("bulkImportMessage"),file=$("bulkCsv").files[0];if(!file)return;
 status.textContent="Reading CSV…";
 try{
  const records=parseCsv(await file.text());
  const required=["name_en","name_te","name_hi","category_id","brand","model","description_en","description_te","description_hi","price_inr","seller","source_url"];
  const allowed=["electronics","home-kitchen","smart-home","personal-care","fashion-lifestyle"];
  const invalid=records.filter(r=>required.some(k=>!r[k])||!allowed.includes(r.category_id)||!Number.isFinite(Number(r.price_inr))||Number(r.price_inr)<0||!/^https:\\/\\//i.test(r.source_url));
  if(invalid.length){throw new Error("Check CSV rows "+invalid.map(r=>r.__row).join(", ")+". Required fields, category, non-negative price and HTTPS source URL must be valid.");}
  const {data:auth,error:authError}=await db.auth.getUser();if(authError||!auth.user)throw new Error("Session expired. Sign in again.");
  let created=0,failed=[];
  for(const r of records){
   const slug=(r.slug||r.name_en).toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")+"-"+Date.now().toString(36)+"-"+created;
   const {data:p,error:pe}=await db.from("products").insert({slug,category_id:r.category_id,brand:r.brand||null,model:r.model||null,image_url:r.image_url||null,created_by:auth.user.id,status:"draft"}).select().single();
   if(pe){failed.push("row "+r.__row+": "+pe.message);continue;}
   const translations=[["en","name_en","description_en"],["te","name_te","description_te"],["hi","name_hi","description_hi"]].map(([language,n,d])=>({product_id:p.id,language,name:r[n],description:r[d],short_description:r[d].slice(0,180)}));
   const {error:te}=await db.from("product_translations").insert(translations);
   if(te){await db.from("products").delete().eq("id",p.id);failed.push("row "+r.__row+": "+te.message);continue;}
   const {error:pr}=await db.from("product_prices").insert({product_id:p.id,amount:Number(r.price_inr),currency:"INR",seller:r.seller,source_url:r.source_url,checked_by:auth.user.id});
   if(pr){await db.from("product_translations").delete().eq("product_id",p.id);await db.from("products").delete().eq("id",p.id);failed.push("row "+r.__row+": "+pr.message);continue;}
   created++;
  }
  status.textContent="Imported "+created+" draft product(s). "+(failed.length?"Failed: "+failed.join(" | "):"All rows imported successfully.")+" No products were published and no affiliate links were created.";
  $("bulkCsv").value="";loadProducts();
 }catch(err){status.textContent=err.message;}
});

db.auth.getSession().then(({data})=>{if(data.session){login.hidden=true;app.hidden=false;loadProducts();loadOps();}});

async function loadOps(){await Promise.all([loadProgrammes(),loadPriceQueue(),loadRevenue()]);}
async function loadProgrammes(){
 const box=$("programmeList");if(!box)return;
 const {data,error}=await db.from("affiliate_programs").select("*").order("created_at",{ascending:false});
 if(error){box.textContent=error.message;return;}if(!data.length){box.textContent="No affiliate programmes recorded.";return;}
 const table=document.createElement("table");table.className="admin-list";table.innerHTML="<tr><th>Programme</th><th>Network</th><th>Status</th></tr>";
 data.forEach(p=>{const r=document.createElement("tr");[p.name,p.network,p.status].forEach(v=>{const c=document.createElement("td");c.textContent=v;r.append(c);});table.append(r);});box.replaceChildren(table);
}
$("programmeForm")?.addEventListener("submit",async e=>{
 e.preventDefault();const {error}=await db.from("affiliate_programs").insert({name:$("programmeName").value.trim(),network:$("programmeNetwork").value.trim(),programme_url:$("programmeUrl").value||null,status:$("programmeStatus").value,notes:$("programmeNotes").value});
 if(error){say("formMessage",error.message);return;}e.target.reset();say("formMessage","Affiliate programme saved.");loadProgrammes();
});
async function loadPriceQueue(){
 const box=$("priceQueue");if(!box)return;
 const {data,error}=await db.from("price_update_tasks").select("id,product_id,due_at,status,products(slug)").order("due_at",{ascending:true}).limit(50);
 if(error){box.textContent="Run supabase/phase2.sql to enable price queue. "+error.message;return;}if(!data.length){box.textContent="No price checks due.";return;}
 const table=document.createElement("table");table.className="admin-list";table.innerHTML="<tr><th>Product</th><th>Due</th><th>Status</th><th>Action</th></tr>";
 data.forEach(t=>{const r=document.createElement("tr");const n=document.createElement("td");n.textContent=t.products?.slug||t.product_id;r.append(n);const d=document.createElement("td");d.textContent=new Date(t.due_at).toLocaleDateString();r.append(d);const s=document.createElement("td");s.textContent=t.status;r.append(s);const c=document.createElement("td");if(t.status==="due"){const b=document.createElement("button");b.className="secondary-button";b.textContent="Mark checked";b.onclick=async()=>{const {error}=await db.from("price_update_tasks").update({status:"verified",reviewed_at:new Date().toISOString()}).eq("id",t.id);if(error)say("formMessage",error.message);else loadPriceQueue();};c.append(b);}r.append(c);table.append(r);});box.replaceChildren(table);
}
async function loadRevenue(){
 const box=$("revenueSummary");if(!box)return;
 const [links,events]=await Promise.all([db.from("affiliate_links").select("id,retailer,status").eq("status","approved"),db.from("conversion_events").select("order_amount,commission_amount,conversion_status,retailer,converted_at").order("converted_at",{ascending:false}).limit(100)]);
 if(links.error||events.error){box.textContent="Run supabase/phase2.sql to enable analytics. "+(links.error||events.error).message;return;}
 const select=$("conversionLink");select.replaceChildren();links.data.forEach(l=>{const o=document.createElement("option");o.value=l.id;o.textContent=l.retailer+" ("+l.id.slice(0,8)+")";select.append(o);});
 const rows=events.data,confirmed=rows.filter(x=>x.conversion_status==="approved").reduce((s,x)=>s+Number(x.commission_amount||0),0),pending=rows.filter(x=>x.conversion_status==="pending").reduce((s,x)=>s+Number(x.commission_amount||0),0);
 box.textContent="Confirmed commission: ₹"+confirmed.toFixed(2)+" · Pending: ₹"+pending.toFixed(2)+" · Imported conversions: "+rows.length+". Manually imported network reports only.";
 const table=document.createElement("table");table.className="admin-list";table.innerHTML="<tr><th>Retailer</th><th>Commission</th><th>Status</th><th>Date</th></tr>";
 rows.forEach(e=>{const r=document.createElement("tr");[e.retailer,"₹"+Number(e.commission_amount).toFixed(2),e.conversion_status,new Date(e.converted_at).toLocaleDateString()].forEach(v=>{const c=document.createElement("td");c.textContent=v;r.append(c);});table.append(r);});$("conversionList").replaceChildren(table);
}
$("saveConversion")?.addEventListener("click",async()=>{
 const linkId=$("conversionLink").value,retailer=$("conversionRetailer").value.trim();if(!linkId||!retailer){say("formMessage","Select an approved affiliate link and enter retailer name.");return;}
 const {data:link}=await db.from("affiliate_links").select("product_id").eq("id",linkId).single();
 const {error}=await db.from("conversion_events").insert({affiliate_link_id:linkId,product_id:link?.product_id,retailer,order_reference:$("orderReference").value||null,order_amount:Number($("orderAmount").value||0),commission_amount:Number($("commissionAmount").value||0),conversion_status:$("conversionStatus").value,import_notes:"Manually imported from affiliate network report."});
 if(error){say("formMessage",error.message);return;}say("formMessage","Conversion report row saved.");loadRevenue();
});
})();