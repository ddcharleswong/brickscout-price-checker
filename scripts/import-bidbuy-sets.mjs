import { writeFile } from 'node:fs/promises';

const base='https://www.bidbuy4u.com.tw/categories/%E7%9B%92%E7%B5%84';
const themes=[
 ['得寶','Duplo'],['蓋比','Gabby’s Dollhouse'],['布麗','Bluey'],['經典','Classic'],['ICONS','Icons'],['Iconic','Iconic'],['IDEAS','Ideas'],['建築','Architecture'],['創世神','Minecraft'],['3 in 1','Creator 3-in-1'],['藝術','Art'],['大頭','BrickHeadz'],['科技','Technic'],['DOTS','DOTS'],['女孩','Friends'],['迪士尼','Disney'],['城市','City'],['超級瑪利歐','Super Mario'],['DREAMZzz','DREAMZzz'],['旋風忍者','Ninjago'],['星際大戰','Star Wars'],['小小兵','Minions'],['超級英雄','Marvel & DC'],['哈利波特','Harry Potter'],['極速賽車','Speed Champions'],['侏羅紀世界','Jurassic World'],['音速小子','Sonic'],['動物森友會','Animal Crossing'],['印第安納瓊斯','Indiana Jones'],['悟空小俠','Monkie Kid'],['薩爾達傳說','The Legend of Zelda'],['魔法壞女巫','Wicked'],['要塞英雄','Fortnite'],['星期三','Wednesday'],['地平線大冒險','Horizon'],['航海王','One Piece'],['Nike','Nike'],['Editions Sports','Editions Sports'],['BrickLink','BrickLink'],['Pokémon','Pokémon'],['史瑞克','Shrek'],['Kpop','KPop Demon Hunters']
];
const clean=s=>s.replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/&quot;/g,'"').replace(/\s+/g,' ').trim();
const money=s=>{const m=s?.match(/NT\$([\d,]+)/);return m?Number(m[1].replaceAll(',','')):null};
const inferTheme=(title,set)=>{
 const named=themes.find(([token])=>title.toLowerCase().includes(token.toLowerCase()))?.[1];
 if(named) return named;
 if(set.startsWith('104')) return 'Duplo';
 if(/^21[25]/.test(set)) return 'Minecraft';
 if(set.startsWith('312')) return 'Art';
 if(/^408|^409/.test(set)) return 'BrickHeadz';
 if(/^42[67]/.test(set)) return 'Friends';
 if(set.startsWith('430')) return 'Editions Sports';
 if(set.startsWith('720')) return 'Super Mario';
 if(set.startsWith('763')) return 'Marvel & DC';
 if(set==='77093') return 'The Legend of Zelda';
 if(set.startsWith('779')) return 'Jurassic World';
 return 'Other LEGO Sets';
};
const products=new Map();
for(let page=1;;page++){
 if(page>1) await new Promise(resolve=>setTimeout(resolve,1500));
 const response=await fetch(`${base}?limit=48&page=${page}`, {headers:{
  'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  Referer:'https://www.bidbuy4u.com.tw/'
 }});
 if(!response.ok) throw new Error(`BidBuy page ${page}: HTTP ${response.status}; stopping without writing`);
 const html=await response.text();
 if(/The site is now busy|captcha|cf-chl-/i.test(html)) throw new Error('Blocked response; stopping without writing');
 const listings=[...html.matchAll(/<div class="product-item">([\s\S]*?)<\/product-item>/g)];
 for(const match of listings){
  const block=match[1];
  const title=clean(block.match(/<div class="title[^>]*>([\s\S]*?)<\/div>/)?.[1]||'');
  const set=title.match(/\bLEGO\s+(\d{4,6})\b/i)?.[1];
  if(!set) continue;
  const source=block.match(/href="(https:\/\/www\.bidbuy4u\.com\.tw\/products\/[^"?]+)[^"]*"/)?.[1];
  if(!source) continue;
  const image=block.match(/(?:data-srcset|srcset)="(https:\/\/shoplineimg\.com\/[^\s?]+\/375x\.jpg)/)?.[1];
  const sale=money(block.match(/price__sale[^>]*>([^<]+)/)?.[1]);
  const regular=money(block.match(/price__regular[\s\S]*?<span[^>]*>([^<]+)/)?.[1]);
  const fallback=money(block.match(/sl-price[^>]*>([^<]+)/)?.[1]);
  const theme=inferTheme(title,set);
  const status=/sold-out-item|out-of-stock/.test(block)?'Sold out':/即將開賣/.test(title)?'Coming soon':/盒損品/.test(title)?'Damaged box':'Available';
  const name=title.replace(new RegExp(`^LEGO\\s+${set}\\s*`,'i'),'').replace(/\s+樂高®.*$/,'').trim();
  const next={set,name,theme,price:sale??fallback,listPrice:regular??sale??fallback,source,image:image||'',status};
  const prior=products.get(set);
  if(!prior||(!prior.price&&next.price)||prior.status==='Sold out'&&next.status!=='Sold out') products.set(set,next);
 }
 if(listings.length<48) break;
}
const rows=[...products.values()].sort((a,b)=>a.theme.localeCompare(b.theme)||a.set.localeCompare(b.set));
const out=`export type TaiwanProduct = { set:string; name:string; theme:string; price:number|null; listPrice:number|null; source:string; image:string; status:string };\n\nexport const taiwanProducts:TaiwanProduct[] = ${JSON.stringify(rows,null,2)};\n`;
await writeFile(new URL('../app/taiwan-products.ts',import.meta.url),out);
console.log(JSON.stringify({products:rows.length,themes:new Set(rows.map(x=>x.theme)).size,counts:Object.fromEntries([...new Set(rows.map(x=>x.theme))].map(t=>[t,rows.filter(x=>x.theme===t).length]))},null,2));
