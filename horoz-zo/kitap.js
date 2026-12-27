(function(){
"use strict";
/* Çerçeve: kapak ve etkinlik kartları, pencere, soru türleri, kayıt. Kitabın sayfaları ve metni bu sitede YOKTUR; öğrenci basılı kitabı okur (27.12.2026). */
var V=window.ZO, $=function(i){return document.getElementById(i);};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
/* ---------- kayıt: yalnız bu cihazda ---------- */
var K={};
K.yapildi=K.yapildi||{};K.yanit=K.yanit||{};
function sakla(){return true;}
function tamam(id){if(!K.yapildi[id]){K.yapildi[id]=new Date().toLocaleDateString("tr-TR");sakla();}var b=document.querySelector('.kart[data-id="'+id+'"]');if(b)yildiz(b);}
function yildiz(b){b.classList.add("bitti");if(!b.querySelector(".yil"))b.insertAdjacentHTML("beforeend",'<img class="yil" src="kr/yildiz.webp" alt="Yapıldı">');}

/* ---------- pencere ---------- */
var P=$("pencere"),kayit=null,tik=null,ses=null;
function sus(){if(ses){ses.pause();ses=null;}}
function cal(yol){sus();ses=new Audio(yol);var p=ses.play();if(p)p.catch(function(){});return ses;}
function ac(bas,h,genis){sus();if(kayit)kayit.stop();tik=null;$("p-bas").textContent=bas;$("p-ic").innerHTML=h||"";P.className=genis||"";if(!P.open)P.showModal();P.scrollTop=0;return $("p-ic");}
P.addEventListener("close",function(){sus();if(kayit)kayit.stop();$("p-ic").innerHTML="";tik=null;});
P.addEventListener("click",function(e){if(e.target===P)P.close();});
$("p-kapat").onclick=function(){P.close();};
$("p-ic").addEventListener("click",function(e){var b=e.target.closest("button");if(b&&!b.disabled&&tik)tik(b);});

/* soru türleri: her biri kutuya kendini kurar, bitince bitti(dogruMu) der */
function secenek(k,q,bitti){                                                          /* q.r: şıkların resimleri; q.d yoksa doğru yanıt yoktur */
  var hata=false;
  k.innerHTML='<p class="soru">'+esc(q.s)+'</p><ul class="sec'+(q.r?" resimli":"")+'">'+q.c.map(function(c,j){return'<li><button type="button" data-j="'+j+'">'+(q.r?q.r[j]:"")+(c?"<span>"+esc(c)+"</span>":"")+"</button></li>";}).join("")+'</ul><p class="geri" role="status"></p>';
  tik=function(b){if(b.dataset.j==null)return;var j=+b.dataset.j,d=q.d==null||j===q.d;
    b.classList.add(q.d==null?"secili":d?"dogru":"yanlis");
    if(q.d==null)[].forEach.call(k.querySelectorAll("[data-j]"),function(x){if(x!==b)x.classList.remove("secili");});
    if(q.tekrar&&!d){b.disabled=true;hata=true;k.querySelector(".geri").textContent=q.ipucu;return;}
    if(q.d!=null)[].forEach.call(k.querySelectorAll("[data-j]"),function(x){x.disabled=true;if(+x.dataset.j===q.d)x.classList.add("dogru");});
    k.querySelector(".geri").textContent=q.d==null?q.not:d?q.dogruNot||"Doğru!":"Doğru yanıt yeşil olan.";bitti(d&&!hata,q.c[j]);};
}
function sirala(k,q,bitti){
  var s=0,hata=false;k.innerHTML='<p class="soru">'+esc(q.s)+'</p><ul class="sec">'+q.kar.map(function(n){return'<li><button type="button" data-n="'+n+'">'+esc(q.dizi[n])+"</button></li>";}).join("")+'</ul><p class="geri" role="status">İlk olaydan başla.</p>';
  tik=function(b){if(b.dataset.n==null)return;var g=k.querySelector(".geri");
    if(+b.dataset.n===s){s++;b.disabled=true;b.className="dogru";b.textContent=s+". "+b.textContent;
      if(s===q.dizi.length){g.textContent=hata?"Tamam, olaylar sırada.":"Harika, hepsini doğru sıraladın!";bitti(!hata);}else g.textContent="Doğru. Sonra ne oldu?";}
    else{hata=true;g.textContent="Bu olay daha sonra oluyor. Bir daha düşün.";}};
}
function esle(k,q,bitti){
  var sec=null,kalan=q.sol.length,hata=false;
  k.innerHTML='<p class="soru">'+esc(q.s)+'</p><div class="iki"><div>'+q.sol.map(function(x,j){return'<button type="button" class="parca" data-sol="'+j+'">'+esc(x)+"</button>";}).join("")+"</div><div>"+q.kar.map(function(j){return'<button type="button" class="parca" data-sag="'+j+'">'+esc(q.sag[j])+"</button>";}).join("")+'</div></div><p class="geri" role="status">Önce soldan bir karakter seç.</p>';
  tik=function(b){var g=k.querySelector(".geri");
    if(b.dataset.sol!=null){if(sec)sec.classList.remove("secili");sec=b;b.classList.add("secili");g.textContent="Şimdi ne yaptığını seç.";}
    else if(b.dataset.sag!=null&&sec){if(b.dataset.sag===sec.dataset.sol){[b,sec].forEach(function(x){x.classList.remove("secili");x.classList.add("dogru");x.disabled=true;});
        var ad=sec.textContent;b.innerHTML="<b>"+esc(ad)+":</b> "+esc(b.textContent);sec=null;kalan--;g.textContent=kalan?"Doğru. Sıradaki karakteri seç.":"Hepsi eşleşti!";if(!kalan)bitti(!hata);}
      else{hata=true;g.textContent="Bunu o yapmadı. Bir daha dene.";}}
    else if(b.dataset.sag!=null)g.textContent="Önce soldan bir karakter seç.";};
}
function bosluk(k,q,bitti){
  var p=q.cumle.split("___"),dol=[],hata=false;
  k.innerHTML='<p class="soru">Boşluklara uygun kelimeleri sırayla seç.</p><p class="cumle">'+p.map(function(x,j){return esc(x)+(j<p.length-1?'<span class="bosluk" data-b="'+j+'">…</span>':"");}).join("")+'</p><div class="kelimeler">'+q.kelime.map(function(w,j){return'<button type="button" class="parca" data-w="'+j+'">'+esc(w)+"</button>";}).join("")+'</div><p class="geri" role="status"></p>';
  tik=function(b){if(b.dataset.w==null||dol.length===q.dogru.length)return;var g=k.querySelector(".geri");
    if(+b.dataset.w===q.dogru[dol.length]){var y=k.querySelector('[data-b="'+dol.length+'"]');y.textContent=b.textContent;y.classList.add("dogru");b.disabled=true;dol.push(1);
      g.textContent=dol.length===q.dogru.length?"Cümle tamam!":"Doğru. Şimdi ikinci boşluk.";if(dol.length===q.dogru.length)bitti(!hata);}
    else{hata=true;g.textContent="Bu kelime buraya uymuyor.";}};
}
function sesKaydi(k){                                                              /* kayıt yalnız bu cihazda, pencere kapanana dek durur */
  var g=k.querySelector(".kayit"),b=g.querySelector("button"),n=g.querySelector(".geri");
  if(kayit){kayit.stop();return;}
  if(!navigator.mediaDevices||!window.MediaRecorder){n.textContent="Bu tarayıcı ses kaydını desteklemiyor.";return;}
  navigator.mediaDevices.getUserMedia({audio:true}).then(function(ak){
    var c=[],r=kayit=new MediaRecorder(ak);r.ondataavailable=function(e){c.push(e.data);};
    r.onstop=function(){clearInterval(say);sure.textContent="";ak.getTracks().forEach(function(t){t.stop();});kayit=null;b.textContent="Yeniden kaydet";n.textContent="Kaydın hazır, dinleyebilirsin.";
      var a=g.querySelector("audio")||g.appendChild(document.createElement("audio"));a.controls=true;a.src=URL.createObjectURL(new Blob(c,{type:r.mimeType}));};
    r.start();b.textContent="Kaydı bitir";n.textContent="Dinliyorum…";
    /* kayıt en çok 60 saniye; süre dolunca kendi durur */
    var sure=g.querySelector(".sure"),bas=Date.now(),say=setInterval(yazSure,250);yazSure();
    function yazSure(){var sn=Math.min(60,Math.floor((Date.now()-bas)/1000));sure.textContent=sn+" / 60 saniye";if(sn>=60&&r.state==="recording")r.stop();}
  }).catch(function(){n.textContent="Mikrofon açılamadı. Tarayıcıdan izin verip yeniden dene.";});
}
var KAYIT='<div class="kayit"><button type="button" class="git" data-kayit="1" style="--r:var(--mavi)">Sesli anlat</button><p class="sure"></p><p class="geri" role="status"></p></div>';
function sorular(){
  var n=0,puan={},cv=[],Q=V.soru;Z.ac("Kitap sonu soruları","");
  function goster(){
    var q=Q[n],k=$("p-ic");k.innerHTML='<p class="beceri">'+esc(q.b)+", soru "+(n+1)+" / "+Q.length+'</p><div id="q"></div><div class="alt"><span></span><button type="button" class="git" data-sonra="1">'+(n===Q.length-1?"Sonucu gör":"Sonraki soru")+"</button></div>";
    var y=$("q");function bitti(d,sec){cv[n]={ok:!!d,c:sec};var p=puan[q.b]=puan[q.b]||[0,0];p[1]++;if(d)p[0]++;}
    tik=null;
    if(q.t==="esle")esle(y,q,bitti);else if(q.t==="sirala")sirala(y,q,bitti);else if(q.t==="bosluk")bosluk(y,q,bitti);
    else if(q.t==="yazi")y.innerHTML='<label class="soru" for="yz" style="display:block">'+esc(q.s)+'</label><textarea id="yz" maxlength="100" aria-describedby="yzn">'+esc(K.sonyazi||"")+'</textarea><p class="sayac" id="yzn"></p>',($("yz").oninput=function(){$("yzn").textContent=$("yz").value.length+" / 100 karakter";})();
    else if(q.t==="ses")y.innerHTML='<p class="soru">'+esc(q.s)+"</p>"+KAYIT;
    else secenek(y,q,bitti);
    var t=tik;tik=function(b){if(b.dataset.sonra){var yz=$("yz");if(yz){K.sonyazi=yz.value.trim();sakla();}if(kayit)kayit.stop();n++;P.scrollTop=0;n<Q.length?goster():sonuc();}else if(b.dataset.kayit)sesKaydi(y);else if(t)t(b);};
  }
  function sonuc(){
    var b=Object.keys(puan);if(b.length){K.puan=puan;K.cv=cv;sakla();tamam("sorular");}
    $("p-ic").innerHTML='<p class="soru">'+(b.length?"Okuma becerilerine göre sonuçların":"Henüz hiçbir soruyu yanıtlamadın.")+'</p><ul class="karne">'+b.map(function(x){return"<li><span>"+esc(x)+'</span><i style="--o:'+Math.round(puan[x][0]/puan[x][1]*100)+'%"></i><b>'+puan[x][0]+" / "+puan[x][1]+"</b></li>";}).join("")+'</ul><div class="alt"><button type="button" class="git" data-bas="1">Baştan çöz</button><button type="button" class="git" data-rapor="1" style="--r:var(--mavi)">Yanıtlarımı gör</button></div>';
    tik=function(b){if(b.dataset.bas)sorular();else if(b.dataset.rapor)Z.baslat("rapor");};
  }
  goster();
}


/* ---------- kartlar: etkinlik.js Z.kur(liste) ile doldurur ---------- */
var L={};
var Z=window.ZoSayfa={V:V,K:K,$:$,esc:esc,sakla:sakla,tamam:tamam,ac:ac,cal:cal,sus:sus,secenek:secenek,sirala:sirala,sorular:sorular,KAYIT:KAYIT,sesKaydi:sesKaydi,
  tik:function(f){if(f)tik=f;return tik;},
  baslat:function(id){L[id].ac();},
  kur:function(liste){
    liste.forEach(function(x){L[x.id]=x;});
    [1,2,3].forEach(function(n){$("b"+n).innerHTML=liste.filter(function(x){return x.b===n;}).map(function(x){
      return'<button type="button" class="kart'+(x.oyun?" oyun":"")+'" data-id="'+x.id+'"><span class="res"><img src="'+x.g+'" alt="" loading="lazy"'+(x.k?' style="object-position:'+x.k+'"':"")+"></span>"+(x.s?'<span class="ayrac">'+x.s+"<small>sayfa</small></span>":"")+"<b>"+esc(x.ad)+"</b><span>"+esc(x.ne)+"</span>"+(x.kod?"<small>Maarif kodu: "+x.kod+"</small>":"")+"</button>";}).join("");});
    Object.keys(K.yapildi).forEach(function(id){var b=document.querySelector('.kart[data-id="'+id+'"]');if(b)yildiz(b);});
  }};
document.querySelector("main").addEventListener("click",function(e){var b=e.target.closest(".kart");if(b)Z.baslat(b.dataset.id);});
})();
