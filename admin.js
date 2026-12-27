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
  const archive=document.createElement("button");archive.className="secondary-button";archive.textContent="Archive";archive.onclick=()=>archiveProduct(p.id);actions.append(archive);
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
async function archiveProduct(id){const {error}=await db.from("products").update({status:"archived"}).eq("id",id);if(error){say("formMessage",error.message);return;}loadProducts();}
$("loginForm").addEventListener("submit",async e=>{
 e.preventDefault();say("loginMessage","Signing in…");
 const {error}=await db.auth.signInWithPassword({email:$("email").value,password:$("password").value});
 if(error){say("loginMessage",error.message);return;}
 login.hidden=true;app.hidden=false;loadProducts();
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
db.auth.getSession().then(({data})=>{if(data.session){login.hidden=true;app.hidden=false;loadProducts();}});
})();