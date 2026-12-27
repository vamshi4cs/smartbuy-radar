-- SmartBuy Radar: demo catalogue seed (10 products)
-- TEST DATA ONLY. All products remain draft and are NOT publicly visible.
-- Prices are illustrative, not live retailer quotes. Seller is explicitly marked
-- as test data. No affiliate links are created.
-- Run in Supabase SQL Editor after schema.sql, phase2.sql (optional),
-- and fix_permissions.sql. Safe to re-run.

with seed (
  slug, category_id, brand, model,
  name_en, name_te, name_hi,
  desc_en, desc_te, desc_hi,
  demo_price
) as (
  values
  ('test-logitech-m185','electronics','Logitech','M185',
   'Logitech M185 Wireless Mouse','Logitech M185 వైర్‌లెస్ మౌస్','Logitech M185 वायरलेस माउस',
   'TEST LISTING: Compact wireless mouse for everyday computer use. Verify specifications and current price before publishing.',
   'పరీక్ష జాబితా: రోజువారీ కంప్యూటర్ వినియోగం కోసం కాంపాక్ట్ వైర్‌లెస్ మౌస్. ప్రచురించే ముందు వివరాలు మరియు ప్రస్తుత ధరను ధృవీకరించండి.',
   'परीक्षण सूची: रोज़मर्रा के कंप्यूटर उपयोग के लिए कॉम्पैक्ट वायरलेस माउस। प्रकाशित करने से पहले विवरण और मौजूदा कीमत सत्यापित करें।', 780),
  ('test-sandisk-ultra-128gb','electronics','SanDisk','Ultra 128GB',
   'SanDisk Ultra 128GB microSD Card','SanDisk Ultra 128GB మైక్రో SD కార్డ్','SanDisk Ultra 128GB माइक्रो SD कार्ड',
   'TEST LISTING: 128GB memory card concept listing. Check device compatibility, speed rating and live price.',
   'పరీక్ష జాబితా: 128GB మెమరీ కార్డ్ నమూనా. పరికర అనుకూలత, వేగం రేటింగ్ మరియు ప్రస్తుత ధరను తనిఖీ చేయండి.',
   'परीक्षण सूची: 128GB मेमोरी कार्ड का नमूना। डिवाइस अनुकूलता, स्पीड रेटिंग और मौजूदा कीमत जाँचें।', 999),
  ('test-anker-20w-charger','electronics','Anker','20W USB-C',
   'Anker 20W USB-C Charger','Anker 20W USB-C ఛార్జర్','Anker 20W USB-C चार्जर',
   'TEST LISTING: Compact USB-C charger concept listing. Verify supported charging standards and included cable.',
   'పరీక్ష జాబితా: కాంపాక్ట్ USB-C ఛార్జర్ నమూనా. మద్దతు ఉన్న ఛార్జింగ్ ప్రమాణాలు మరియు కేబుల్‌ను ధృవీకరించండి.',
   'परीक्षण सूची: कॉम्पैक्ट USB-C चार्जर का नमूना। समर्थित चार्जिंग मानक और केबल सत्यापित करें।', 1299),
  ('test-prestige-electric-kettle','home-kitchen','Prestige','1.5L Kettle',
   'Prestige 1.5L Electric Kettle','Prestige 1.5L ఎలక్ట్రిక్ కెటిల్','Prestige 1.5L इलेक्ट्रिक केतली',
   'TEST LISTING: 1.5 litre electric kettle concept listing. Verify material, wattage, warranty and current price.',
   'పరీక్ష జాబితా: 1.5 లీటర్ ఎలక్ట్రిక్ కెటిల్ నమూనా. మెటీరియల్, వాటేజ్, వారంటీ మరియు ప్రస్తుత ధరను ధృవీకరించండి.',
   'परीक्षण सूची: 1.5 लीटर इलेक्ट्रिक केतली का नमूना। सामग्री, वाट क्षमता, वारंटी और मौजूदा कीमत सत्यापित करें।', 1199),
  ('test-borosil-lunch-box','home-kitchen','Borosil','Lunch Box',
   'Borosil Insulated Lunch Box','Borosil ఇన్సులేటెడ్ లంచ్ బాక్స్','Borosil इंसुलेटेड लंच बॉक्स',
   'TEST LISTING: Insulated lunch box concept listing. Verify capacity, materials and care instructions.',
   'పరీక్ష జాబితా: ఇన్సులేటెడ్ లంచ్ బాక్స్ నమూనా. సామర్థ్యం, మెటీరియల్స్ మరియు సంరక్షణ సూచనలను ధృవీకరించండి.',
   'परीक्षण सूची: इंसुलेटेड लंच बॉक्स का नमूना। क्षमता, सामग्री और देखभाल निर्देश सत्यापित करें।', 899),
  ('test-mi-smart-bulb','smart-home','Xiaomi','Mi Smart LED Bulb',
   'Mi Smart LED Bulb','Mi స్మార్ట్ LED బల్బ్','Mi स्मार्ट LED बल्ब',
   'TEST LISTING: Smart LED bulb concept listing. Verify app, voice assistant, Wi-Fi compatibility and brightness.',
   'పరీక్ష జాబితా: స్మార్ట్ LED బల్బ్ నమూనా. యాప్, వాయిస్ అసిస్టెంట్, Wi-Fi అనుకూలత మరియు ప్రకాశాన్ని ధృవీకరించండి.',
   'परीक्षण सूची: स्मार्ट LED बल्ब का नमूना। ऐप, वॉइस असिस्टेंट, Wi-Fi अनुकूलता और चमक सत्यापित करें।', 699),
  ('test-tp-link-tapo-plug','smart-home','TP-Link','Tapo P100',
   'TP-Link Tapo Smart Plug','TP-Link Tapo స్మార్ట్ ప్లగ్','TP-Link Tapo स्मार्ट प्लग',
   'TEST LISTING: Wi-Fi smart plug concept listing. Verify socket type, load rating and regional compatibility.',
   'పరీక్ష జాబితా: Wi-Fi స్మార్ట్ ప్లగ్ నమూనా. సాకెట్ రకం, లోడ్ రేటింగ్ మరియు ప్రాంతీయ అనుకూలతను ధృవీకరించండి.',
   'परीक्षण सूची: Wi-Fi स्मार्ट प्लग का नमूना। सॉकेट प्रकार, लोड रेटिंग और क्षेत्रीय अनुकूलता सत्यापित करें।', 899),
  ('test-philips-trimmer','personal-care','Philips','BT1234',
   'Philips Beard Trimmer','Philips గడ్డం ట్రిమ్మర్','Philips दाढ़ी ट्रिमर',
   'TEST LISTING: Beard trimmer concept listing. Verify included attachments, runtime, charging and warranty.',
   'పరీక్ష జాబితా: గడ్డం ట్రిమ్మర్ నమూనా. అటాచ్‌మెంట్లు, బ్యాటరీ సమయం, ఛార్జింగ్ మరియు వారంటీని ధృవీకరించండి.',
   'परीक्षण सूची: दाढ़ी ट्रिमर का नमूना। अटैचमेंट, रनटाइम, चार्जिंग और वारंटी सत्यापित करें।', 1099),
  ('test-nivea-body-lotion','personal-care','Nivea','Body Lotion',
   'Nivea Nourishing Body Lotion','Nivea పోషక బాడీ లోషన్','Nivea पौष्टिक बॉडी लोशन',
   'TEST LISTING: Body lotion concept listing. Verify pack size, ingredients, suitability and current price.',
   'పరీక్ష జాబితా: బాడీ లోషన్ నమూనా. ప్యాక్ పరిమాణం, పదార్థాలు, అనుకూలత మరియు ప్రస్తుత ధరను ధృవీకరించండి.',
   'परीक्षण सूची: बॉडी लोशन का नमूना। पैक आकार, सामग्री, उपयुक्तता और मौजूदा कीमत सत्यापित करें।', 249),
  ('test-wildcraft-backpack','fashion-lifestyle','Wildcraft','Backpack',
   'Wildcraft Everyday Backpack','Wildcraft రోజువారీ బ్యాక్‌ప్యాక్','Wildcraft रोज़मर्रा का बैकपैक',
   'TEST LISTING: Everyday backpack concept listing. Verify capacity, dimensions, material and warranty.',
   'పరీక్ష జాబితా: రోజువారీ బ్యాక్‌ప్యాక్ నమూనా. సామర్థ్యం, కొలతలు, మెటీరియల్ మరియు వారంటీని ధృవీకరించండి.',
   'परीक्षण सूची: रोज़मर्रा के बैकपैक का नमूना। क्षमता, माप, सामग्री और वारंटी सत्यापित करें।', 1499)
),
inserted as (
  insert into public.products (slug, category_id, brand, model, status)
  select slug, category_id, brand, model, 'draft'
  from seed
  on conflict (slug) do nothing
  returning id, slug
),
all_seed_products as (
  select p.id, s.*
  from seed s
  join public.products p on p.slug = s.slug
),
translation_rows as (
  select id as product_id, 'en'::text as language, name_en as name, desc_en as description from all_seed_products
  union all
  select id, 'te', name_te, desc_te from all_seed_products
  union all
  select id, 'hi', name_hi, desc_hi from all_seed_products
)
insert into public.product_translations (product_id, language, name, description, short_description)
select product_id, language, name, description, left(description, 140)
from translation_rows
on conflict (product_id, language) do update
set name = excluded.name,
    description = excluded.description,
    short_description = excluded.short_description;

-- Add clearly labelled illustrative prices for testing only.
insert into public.product_prices (product_id, amount, currency, seller, source_url, is_current)
select p.id, s.demo_price, 'INR', 'TEST DATA — NOT A VERIFIED RETAILER', null, true
from all_seed_products s
join public.products p on p.slug = s.slug
where not exists (
  select 1 from public.product_prices pp
  where pp.product_id = p.id
    and pp.seller = 'TEST DATA — NOT A VERIFIED RETAILER'
);

-- Confirm the seeded catalogue. Every row must remain draft.
select p.slug, p.category_id, p.status, count(t.id) as translation_count
from public.products p
left join public.product_translations t on t.product_id = p.id
where p.slug like 'test-%'
group by p.slug, p.category_id, p.status
order by p.category_id, p.slug;
