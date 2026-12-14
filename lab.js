// Lab: the hands-on 2D sections. Uses PL from content.js.
{
const $=s=>document.querySelector(s),nf=(x,d=0)=>x.toLocaleString('en-US',{maximumFractionDigits:d});
const press=(box,b)=>box.querySelectorAll('button[aria-pressed]').forEach(x=>x.setAttribute('aria-pressed',x===b));
const sel=5;
const tcol=t=>t>20000?'#9dbcff':t>11000?'#b4ccff':t>8000?'#d5e2ff':t>6200?'#f8f4ff':t>5200?'#ffefd0':t>4000?'#ffc98c':'#ff9563';
// name, latin, K, Lsun, Rsun, Msun, ly, type, where, note, label dx, dy, anchor
const ST=[
['الشمس','Sun',5772,1,1,1,0,'G2V','مركز مجموعتنا','النجم الوحيد الذي نرى تفاصيل سطحه عن قرب.',12,5,'start'],
['الشعرى اليمانية','Sirius A',9845,24.7,1.71,2.06,8.6,'A0','الكلب الأكبر','ألمع نجم في سماء الليل. ورد ذكر الشعرى في القرآن في سورة النجم.',-12,-6,'end'],
['الشعرى ب','Sirius B',25369,.0245,.0081,1.02,8.6,'DA2','الكلب الأكبر','قزم أبيض يرافق الشعرى اليمانية. كتلته كتلة الشمس وحجمه أصغر قليلاً من الأرض.',12,5,'start'],
['سهيل','Canopus',7400,16600,73.3,9.3,310,'A9','القاعدة','ثاني ألمع نجوم الليل. يرتبط طلوعه في أواخر أغسطس بانكسار الحر في الجزيرة العربية.',0,-15,'middle'],
['السماك الرامح','Arcturus',4286,170,25.4,1.08,36.7,'K1.5','العواء','عملاق برتقالي يشبه ما ستصير إليه الشمس.',-14,14,'end'],
['النسر الواقع','Vega',9490,47.2,2.57,2.15,25,'A0','القيثارة','كان نجم القطب نحو 12000 قبل الميلاد وسيعود إليه بعد نحو 12 ألف سنة.',12,-8,'start'],
['رجل الجبار','Rigel',12100,120000,74.1,21,848,'B8','الجبار','عملاق أزرق فائق يضيء بقدر 120 ألف شمس.',0,-15,'middle'],
['منكب الجوزاء','Betelgeuse',3600,87100,764,14,548,'M1','الجبار','عملاق أحمر فائق سينفجر مستعراً أعظم، وقد يحدث ذلك خلال 100 ألف سنة.',4,-22,'middle'],
['قلب العقرب','Antares',3660,75900,680,13,550,'M1.5','العقرب','لو وُضع مكان الشمس لتجاوز مدار المريخ.',0,32,'middle'],
['ذنب الدجاجة','Deneb',8900,117500,138,8.8,2029,'A2','الدجاجة','من أبعد النجوم اللامعة. بعده غير محسوم بدقة.',0,-16,'middle'],
['النسر الطائر','Altair',7700,10.6,1.79,1.86,16.7,'A7','العقاب','يدور حول نفسه في أقل من 10 ساعات فانبعج عند خط استوائه.',12,0,'start'],
['الدبران','Aldebaran',3900,439,45.1,1.03,67,'K5','الثور','عملاق برتقالي يمثل عين الثور.',-16,-4,'end'],
['الشعرى الشامية','Procyon',6582,7.05,2.04,1.48,11.5,'F5','الكلب الأصغر','يرافقه قزم أبيض مثل الشعرى اليمانية.',12,12,'start'],
['نجم القطب','Polaris',6015,1260,46.3,5.1,447,'F7','الدب الأصغر','يقع فوق القطب الشمالي تقريباً فيدل على الشمال. يتغير لمعانه كل 4 أيام.',0,-14,'middle'],
['السماك الأعزل','Spica',25300,20500,7.47,10,250,'B1','العذراء','نجمان متقاربان يدوران حول بعضهما كل 4 أيام.',0,-13,'middle'],
['فم الحوت','Fomalhaut',8590,16.6,1.84,1.92,25.1,'A4','الحوت الجنوبي','يحيط به قرص واسع من الغبار.',-12,12,'end'],
['بروكسيما','Proxima Centauri',2900,.00151,.141,.122,4.25,'M5.5','القنطورس','أقرب نجم إلى الشمس. قزم أحمر خافت لا تراه العين المجردة.',-10,5,'end']];
let cur=7;
const sinfo=()=>{const s=ST[cur];$('#sinfo').innerHTML=`<h3 style="font-size:32px">${s[0]}</h3><bdi class="mut">${s[1]}</bdi><p>${s[9]}</p><dl>${[['الكوكبة',s[8]],['البعد',s[6]?nf(s[6],2)+' سنة ضوئية':'150 مليون كم'],['حرارة السطح',nf(Math.round((s[2]-273)/10)*10)+' °م'],['الإضاءة',nf(s[3],4)+' × الشمس'],['القطر',nf(s[4],4)+' × الشمس'],['الكتلة',nf(s[5],2)+' × الشمس'],['النوع الطيفي',`<bdi>${s[7]}</bdi>`]].map(a=>`<div><dt>${a[0]}</dt><dd>${a[1]}</dd></div>`).join('')}</dl>`};
const hr=$('#hr');
const drawHR=()=>{const W=hr.clientWidth;if(!W)return;const H=Math.max(440,Math.min(600,W*.78)),sm=W<520,l=46,r=12,t=16,b=48;hr.setAttribute('viewBox',`0 0 ${W} ${H}`);hr.style.height=H+'px';
 const X=k=>l+(Math.log(40000)-Math.log(k))/(Math.log(40000)-Math.log(2400))*(W-l-r),Y=v=>t+(6.2-Math.log10(v))/(10)*(H-t-b);
 const ms=[[38000,3e5],[25000,18000],[15000,700],[10000,40],[7500,9],[5800,1],[4400,.17],[3400,.015],[2600,.0006]];
 let o=[1e6,1e4,100,1,.01].map(v=>`<line x1="${l}" x2="${W-r}" y1="${Y(v)}" y2="${Y(v)}" stroke="#1b383d"/><text x="${l-6}" y="${Y(v)+5}" text-anchor="end" font-size="13">${v>=1e6?'1M':v>=1e4?'10K':v}</text>`).join('');
 o+=[30000,10000,6000,3000].map(k=>`<text x="${X(k)}" y="${H-26}" text-anchor="middle" font-size="13">${nf(k)}</text>`).join('');
 o+=`<text x="${(l+W-r)/2}" y="${H-5}" text-anchor="middle" font-size="13.5">حرارة السطح بالكلفن (الأسخن يساراً)</text><text transform="translate(12 ${H*.72}) rotate(-90)" text-anchor="middle" font-size="13.5">الإضاءة (الشمس = 1)</text>`;
 o+=`<polyline points="${ms.map(p=>X(p[0])+','+Y(p[1])).join(' ')}" fill="none" stroke="#17353b" stroke-width="${sm?30:44}" stroke-linecap="round" stroke-linejoin="round"/>`;
 o+=`<text x="${X(4500)}" y="${Y(.02)}" text-anchor="end" font-size="14">التتابع الرئيسي</text><text x="${X(19000)}" y="${Y(.0015)}" text-anchor="middle" font-size="14">الأقزام البيضاء</text><text x="${X(3050)}" y="${Y(2500)}" text-anchor="middle" font-size="14">العمالقة</text>`;
 const keep=new Set(['الشمس','الشعرى اليمانية','الشعرى ب','سهيل','منكب الجوزاء','الدبران','بروكسيما','السماك الأعزل','نجم القطب']);
 ST.map((s,i)=>i).sort((a,c)=>ST[c][4]-ST[a][4]).forEach(i=>{const s=ST[i],x=X(s[2]),y=Y(s[3]),q=Math.max(4,Math.min(17,6+Math.log10(s[4])*3.8));
 o+=`<g class="st" data-i="${i}" tabindex="0" role="button" aria-label="${s[0]}"><circle cx="${x}" cy="${y}" r="${Math.max(q,14)}" fill="transparent"/><circle cx="${x}" cy="${y}" r="${q}" fill="${tcol(s[2])}" stroke="#07181b" stroke-width="2"/>${i===cur?`<circle cx="${x}" cy="${y}" r="${q+5}" fill="none" stroke="#ff7f88" stroke-width="2.5"/>`:''}${!sm||keep.has(s[0])||i===cur?`<text x="${x+s[10]}" y="${y+s[11]}" text-anchor="${s[12]}" font-size="13.5" font-weight="${i===cur?700:400}" paint-order="stroke" stroke="#07181b" stroke-width="3">${s[0]}</text>`:''}</g>`});
 hr.innerHTML=o};
const pick=i=>{cur=+i;drawHR();sinfo()};
hr.addEventListener('click',e=>{const g=e.target.closest('.st');if(g)pick(g.dataset.i)});
hr.addEventListener('keydown',e=>{const g=e.target.closest('.st');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();pick(g.dataset.i);hr.querySelector(`[data-i="${cur}"]`).focus()}});
sinfo();const ro=new ResizeObserver(drawHR);ro.observe(hr.parentElement);

const LIFE=[
['0.2 شمس','قزم أحمر',[[70,'#8a4a3e','سحابة تنهار','يتجمع الغاز البارد ويسخن حتى يبدأ الاندماج.'],[34,'#ff8a5c','قزم أحمر','يحرق وقوده ببطء نحو تريليون سنة، وهذا أطول من عمر الكون.'],[22,'#c9dcff','قزم أبيض','نهاية متوقعة لم تحدث بعد لأي نجم بهذه الكتلة.']]],
['شمس واحدة','مثل الشمس',[[70,'#8a4a3e','سحابة تنهار','تستغرق الولادة نحو 50 مليون سنة.'],[46,'#ffe3ae','تتابع رئيسي','يحرق الهيدروجين نحو 10 مليارات سنة.'],[124,'#ff8a5c','عملاق أحمر','ينتفخ أكثر من 100 ضعف. قد تبتلع الشمس الأرض في هذه المرحلة.'],[100,'ring','سديم كوكبي','يطرد طبقاته الخارجية في الفضاء.'],[16,'#dbe7ff','قزم أبيض','نواة بحجم الأرض تبرد على مدى مليارات السنين.']]],
['10 شموس','نجم ثقيل',[[70,'#8a4a3e','سحابة تنهار','ينشأ النجم في مئات آلاف السنين.'],[64,'#b4ccff','نجم أزرق','يعيش نحو 25 مليون سنة.'],[136,'#ff7b52','عملاق أحمر فائق','يصنع عناصر أثقل حتى يصل إلى الحديد.'],[120,'nova','مستعر أعظم','تنهار النواة وينفجر ما حولها. قد يفوق لمعانه مجرة كاملة لأسابيع.'],[8,'#ffffff','نجم نيوتروني','كتلته أكبر من الشمس وقطره نحو 20 كم.']]],
['30 شمساً','نجم ضخم',[[70,'#8a4a3e','سحابة تنهار','النجوم بهذه الكتلة نادرة.'],[84,'#9dbcff','نجم أزرق ضخم','يعيش نحو 6 ملايين سنة فقط.'],[136,'#ff7b52','عملاق فائق','يفقد جزءاً كبيراً من كتلته رياحاً نجمية.'],[120,'nova','انهيار النواة','قد ينفجر، وقد ينهار مباشرة دون انفجار ظاهر.'],[40,'hole','ثقب أسود','جاذبيته تمنع الضوء من الإفلات.']]]];
const mb=$('#mass');mb.innerHTML=LIFE.map((l,i)=>`<button data-i="${i}" aria-pressed="${i===1}">${l[0]}</button>`).join('');
const life=i=>$('#life').innerHTML=LIFE[i][2].map(([d,c,t,p])=>{const bgc=c==='ring'?'radial-gradient(circle,#fff 0 5%,#123a40 9% 38%,#5fb7b4 56%,#ff7f88 66%,transparent 71%)':c==='nova'?'radial-gradient(circle,#fff 0 12%,#ffe3ae 26%,#ff7f88 44%,#7a3440 58%,transparent 71%)':c==='hole'?'#000':`radial-gradient(circle at 36% 34%,#fff -30%,${c} 55%)`;
 return`<div><i><span class="orb" style="width:${d}px;height:${d}px;background:${bgc};${c==='hole'?'box-shadow:0 0 0 5px #ffc98c,0 0 0 9px #7a3440':''}"></span></i><div><b>${t}</b><span>${p}</span></div></div>`}).join('');
life(1);mb.onclick=e=>{const b=e.target.closest('button');if(b){press(mb,b);life(+b.dataset.i)}};
$('#names').innerHTML=[['الدبران','Aldebaran','لأنه يدبر الثريا، أي يتبعها'],['الطائر','Altair','من النسر الطائر'],['الواقع','Vega','من النسر الواقع، أي المنقض'],['ذنب','Deneb','ذنب الدجاجة'],['رِجل','Rigel','رجل الجوزاء'],['يد الجوزاء','Betelgeuse','قرئت الياء باءً عند النقل إلى اللاتينية'],['فم الحوت','Fomalhaut','موضعه في صورة الحوت الجنوبي'],['رأس الغول','Algol','نجم يخفت كل 2.87 يوم لأن رفيقه يحجبه'],['آخر النهر','Achernar','عند نهاية كوكبة النهر']].map(n=>`<div><b>${n[0]}</b><bdi>${n[1]}</bdi><br><span class="mut">${n[2]}</span></div>`).join('');

// sizes: 1 px = k km
{const k=142984/112;let o='<defs><clipPath id="cp"><rect width="1000" height="300"/></clipPath></defs>';const sr=1391400/k/2;o+=`<circle cx="${70-sr}" cy="130" r="${sr}" fill="#ffc470" clip-path="url(#cp)"/><text x="26" y="136" text-anchor="middle" font-size="15" style="fill:#3a1d08;font-weight:700">الشمس</text>`;
 const xs=[112,168,226,284,390,590,778,900];PL.forEach((p,i)=>{const r=p[2]/k/2;if(i===5)o+=`<ellipse cx="${xs[i]}" cy="130" rx="${r*2.1}" ry="${r*.55}" fill="none" stroke="#cdb88c" stroke-width="13" transform="rotate(-16 ${xs[i]} 130)"/>`;o+=`<circle cx="${xs[i]}" cy="130" r="${r}" fill="${p[1]}"/>`;if(i===5)o+=`<path d="M${xs[i]-r*2.1} 130A${r*2.1} ${r*.55} 0 0 0 ${xs[i]+r*2.1} 130" fill="none" stroke="#e6d3a8" stroke-width="13" transform="rotate(-16 ${xs[i]} 130)"/>`;
 o+=`<text x="${xs[i]}" y="246" text-anchor="middle" font-size="16" style="fill:#f6eee2">${p[0]}</text><text x="${xs[i]}" y="270" text-anchor="middle" font-size="13.5">${nf(p[2])}</text>`});$('#sizes').innerHTML=o+'<text x="500" y="295" text-anchor="middle" font-size="13.5">القطر عند خط الاستواء بالكيلومتر</text>'}

const MET=[['الجاذبية',4,'م/ث²',1],['الكثافة',13,'كغ/م³',0],['سرعة الإفلات',5,'كم/ث',1],['السرعة المدارية',9,'كم/ث',1],['عدد الأقمار',12,'',0],['القطر',2,'كم',0],['البعد عن الشمس',7,'مليون كم',1]];
let met=0;const me=$('#met');me.innerHTML=MET.map((m,i)=>`<button data-i="${i}" aria-pressed="${!i}">${m[0]}</button>`).join('');
const bars=()=>{const m=MET[met],mx=Math.max(...PL.map(p=>p[m[1]]));$('#bars').innerHTML=PL.map((p,i)=>`<div class="${i===sel?'hi':''}"><b>${p[0]}</b><span class="t"><i style="width:calc((100% - 130px)*${p[m[1]]/mx})"></i><span>${nf(p[m[1]],m[3])} <small>${m[2]}</small></span></span></div>`).join('')};
me.onclick=e=>{const b=e.target.closest('button');if(b){met=+b.dataset.i;press(me,b);bars()}};
bars();
const num=q=>Math.max(0,parseFloat($(q).value.replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632).replace(/[٫,]/,'.'))||0);
const calc=()=>{const k=num('#kg'),a=num('#age');$('#calc').innerHTML=PL.map(p=>`<div>${p[0]}<b>${nf(k*p[4]/9.8,1)} كغ</b><span class="mut">عمرك ${nf(a*365.2/p[8],a*365.2/p[8]<10?2:0)} من سنواته</span></div>`).join('')};
$('#kg').oninput=$('#age').oninput=calc;calc();

/* ---------- moons, tables ---------- */
{const m=[['غانيميد','المشتري',5268,'#a3978a'],['تيتان','زحل',5150,'#dba65a'],['عطارد','كوكب للمقارنة',4879,'#4a5f61'],['كاليستو','المشتري',4821,'#7b6f66'],['آيو','المشتري',3643,'#e6cf6d'],['القمر','الأرض',3475,'#c4c1ba'],['أوروبا','المشتري',3122,'#d9cbb4'],['ترايتون','نبتون',2707,'#d4bdb6']];let x=0,o='';
 for(const[n,p,d,c]of m){const r=d/5268*68,w=Math.max(r*2,104);x+=w/2+6;o+=`<circle cx="${x}" cy="${150-r}" r="${r}" fill="${c}"/><path d="M${x} ${150-2*r}A${r} ${r} 0 0 1 ${x} 150A${r*1.5} ${r*1.5} 0 0 0 ${x} ${150-2*r}" fill="#07181b" opacity=".3"/><text x="${x}" y="180" text-anchor="middle" font-size="17" style="fill:#f6eee2">${n}</text><text x="${x}" y="203" text-anchor="middle" font-size="14">${p}</text><text x="${x}" y="226" text-anchor="middle" font-size="14">${nf(d)} كم</text>`;x+=w/2+12}$('#moonsv').innerHTML=o;$('#moonsv').setAttribute('viewBox',`0 0 ${x} 236`)}
const tb=(s,h,r)=>$(s).innerHTML=r.map(q=>'<tr>'+q.map((v,i)=>`<td data-l="${h[i]}">${v}</td>`).join('')+'</tr>').join('');
tb('#dw',['الاسم','القطر','البعد','سنته','أقماره'],[['بلوتو','2,376 كم','39.5 وحدة فلكية','248 سنة','5'],['إيريس','نحو 2,326 كم','68 وحدة فلكية','نحو 559 سنة','1'],['هاوميا','نحو 1,600 كم، وشكله بيضوي','43 وحدة فلكية','نحو 284 سنة','2'],['ماكيماكي','نحو 1,430 كم','45 وحدة فلكية','نحو 306 سنوات','1'],['سيريس','نحو 940 كم','2.8 وحدة فلكية','4.6 سنة','0']]);
{const Y=31557600,r=[['القمر',1.28,'1.3 ثانية'],['الشمس',499,'8 دقائق و19 ثانية'],['نبتون (من الشمس)',15060,'4 ساعات و11 دقيقة'],['فوياجر 1',86400,'يوم كامل، بلغه في 18 نوفمبر 2026'],['بروكسيما',4.25*Y,'4.25 سنة'],['سديم الجبار',1267*Y,'نحو 1,270 سنة'],['مركز المجرة',26700*Y,'26,700 سنة'],['سحابة ماجلان الكبرى',163000*Y,'نحو 163 ألف سنة'],['أندروميدا',2.5e6*Y,'2.5 مليون سنة']],mx=Math.log10(2.5e6*Y);
$('#light').innerHTML=r.map(([n,s,t])=>`<div><b>${n}</b><span class="t"><i style="width:calc((100% - 150px)*${Math.max(.01,Math.log10(s)/mx)})"></i><em>${t}</em></span></div>`).join('')}
{const n=new Date(),d=Math.round((Date.UTC(2027,7,2)-Date.UTC(n.getFullYear(),n.getMonth(),n.getDate()))/864e5);$('#days').textContent=d>0?nf(d):d===0?'اليوم':'انتهى';$('#dlab').textContent=d>0?'يوماً تفصلنا عن الكسوف':''}
// switch between the explorer and the lab
const app=$('#app'),lv=$('#lab-view');
const show=()=>{const l=location.hash==='#lab';app.hidden=l;lv.hidden=!l;document.body.classList.toggle('inlab',l);if(window.atlasRun)atlasRun(!l);if(l)scrollTo(0,0)};
addEventListener('hashchange',show);show();
}
