(function() {
  var sv = JSON.parse(localStorage.getItem("bl_custom_products") || "null");
  if (sv && Array.isArray(sv) && sv.length && typeof products !== "undefined") {
    products.length = 0; sv.forEach(function(x) { products.push(x); });
  }
  var st = document.createElement("style");
  st.textContent = ".bl-bg{display:none;position:fixed;inset:0;background:rgba(0,0,0,.65);z-index:99999;align-items:center;justify-content:center;padding:16px}.bl-bg.open{display:flex}.bl-box{background:#fff;border-radius:20px;max-width:920px;width:100%;max-height:90vh;overflow-y:auto;padding:24px;position:relative}.bl-x{position:absolute;top:14px;right:14px;background:#fce7f3;border:none;width:36px;height:36px;border-radius:50%;font-size:18px;cursor:pointer;color:#9d174d;font-weight:bold}.bl-g{display:grid;grid-template-columns:1fr 1fr;gap:24px}@media(max-width:768px){.bl-g{grid-template-columns:1fr}}.bl-in{width:100%;padding:10px;border:1px solid #d1d5db;border-radius:10px;margin-bottom:10px;box-sizing:border-box;font-size:14px}.bl-btn{background:#9d174d;color:#fff;border:none;padding:11px 20px;border-radius:12px;cursor:pointer;font-weight:600;font-size:14px}.bl-oos{position:absolute;top:8px;left:8px;background:#dc2626;color:#fff;padding:3px 8px;border-radius:6px;font-size:11px;font-weight:700;z-index:5}.bl-ins{position:absolute;top:8px;left:8px;background:#16a34a;color:#fff;padding:3px 8px;border-radius:6px;font-size:11px;font-weight:700;z-index:5}#admList .bl-stock-badge,.bl-modal .bl-stock-badge{display:none!important}#admList img{width:48px!important;height:48px!important;min-width:48px!important;object-fit:cover!important;border-radius:8px!important;flex-shrink:0!important}#admList button{flex-shrink:0!important;white-space:nowrap!important}.bl-slider{position:relative;overflow:hidden;border-radius:16px;background:#fdf2f8;user-select:none;touch-action:pan-y}.bl-track{display:flex;transition:transform .32s ease;width:100%}.bl-slide{min-width:100%;height:400px;object-fit:cover;display:block}.bl-arr{position:absolute;top:50%;transform:translateY(-50%);background:rgba(255,255,255,.88);border:none;width:38px;height:38px;border-radius:50%;font-size:20px;cursor:pointer;color:#9d174d;z-index:4}.bl-arr.prev{left:10px}.bl-arr.next{right:10px}.bl-dots{display:flex;justify-content:center;gap:6px;margin-top:10px}.bl-dot{width:8px;height:8px;border-radius:50%;background:#fbcfe8;cursor:pointer}.bl-dot.act{background:#db2777;width:20px;border-radius:6px}";
  document.head.appendChild(st);
  window.blUp = []; window.blEditId = null;
  window.blReadF = function(inp) {
    window.blUp = [];
    Array.from(inp.files).forEach(function(f) { var r = new FileReader(); r.onload = function(e) { window.blUp.push(e.target.result); }; r.readAsDataURL(f); });
  };
  window.blOpenP = function(id) {
    var p = products.find(function(x) { return x.id === id; }); if (!p) return;
    var imgs = (p.images && p.images.length) ? p.images : [p.img];
    document.getElementById("blMC").textContent = p.category;
    document.getElementById("blMN").textContent = p.name; document.getElementById("blMP").textContent = p.price + " грн";
    document.getElementById("blMD").textContent = p.desc || "Якісний товар з каталогу BagLover.";
    var stB = document.getElementById("blMS");
    stB.textContent = p.outOfStock ? "✕ Немає в наявності" : "✓ В наявності";
    stB.style.background = p.outOfStock ? "#fee2e2" : "#dcfce7"; stB.style.color = p.outOfStock ? "#b91c1c" : "#166534";
    var col = document.getElementById("blSCol"); var idx = 0, sx = 0;
    col.innerHTML = '<div class="bl-slider"><button class="bl-arr prev">‹</button><div class="bl-track">' + imgs.map(function(u){ return '<img class="bl-slide" src="'+u+'">'; }).join("") + '</div><button class="bl-arr next">›</button></div><div class="bl-dots">' + imgs.map(function(_,i){ return '<div class="bl-dot'+(i?'':' act')+'" data-i="'+i+'"></div>'; }).join("") + '</div>';
    var tr = col.querySelector(".bl-track"), dots = col.querySelectorAll(".bl-dot"), pr = col.querySelector(".prev"), nx = col.querySelector(".next");
    if (imgs.length <= 1) { pr.style.display = "none"; nx.style.display = "none"; }
    function go(n) { idx = (n + imgs.length) % imgs.length; tr.style.transform = "translateX(-" + (idx*100) + "%)"; dots.forEach(function(d,i){ d.classList.toggle("act", i===idx); }); }
    pr.onclick = function(){ go(idx-1); }; nx.onclick = function(){ go(idx+1); }; dots.forEach(function(d){ d.onclick = function(){ go(+d.dataset.i); }; });
    var sl = col.querySelector(".bl-slider");
    sl.addEventListener("touchstart", function(e){ sx = e.touches.item(0).clientX; }, {passive:true});
    sl.addEventListener("touchend", function(e){ var df = e.changedTouches.item(0).clientX - sx; if (Math.abs(df) > 40) go(df < 0 ? idx+1 : idx-1); });
    var addB = document.getElementById("blMA");
    addB.textContent = p.outOfStock ? "Немає в наявності" : "Додати в кошик"; addB.disabled = !!p.outOfStock;
    addB.onclick = function(){ if (typeof addToCart === "function") addToCart(p.id); document.getElementById("blPM").classList.remove("open"); };
    document.getElementById("blPM").classList.add("open");
  };
  function saveAll() { localStorage.setItem("bl_custom_products", JSON.stringify(products)); if (typeof renderProducts === "function") renderProducts(); }
  window.blOpenAdmin = function() {
    var pass = prompt("Введіть пароль власника BagLover:");
    if (pass !== "Bgn93bgn") { if (pass !== null) alert("Невірний пароль!"); return; }
    window.blResetForm(); window.blRenderAdm(); document.getElementById("blAM").classList.add("open");
  };
  window.blResetForm = function() {
    window.blEditId = null; window.blUp = [];
    document.getElementById("admFormTitle").textContent = "+ Додати новий товар";
    document.getElementById("aAddBtn").textContent = "Опублікувати товар на сайті";
    document.getElementById("aCancelEdit").style.display = "none";
    document.getElementById("aN").value = ""; document.getElementById("aP").value = ""; document.getElementById("aI").value = ""; document.getElementById("aD").value = ""; document.getElementById("aOOS").checked = false;
  };
  window.blStartEdit = function(id) {
    var p = products.find(function(x) { return x.id === id; }); if (!p) return;
    window.blEditId = id; window.blUp = [];
    document.getElementById("admFormTitle").textContent = "✏️ Редагування: " + p.name;
    document.getElementById("aAddBtn").textContent = "Зберегти зміни";
    document.getElementById("aCancelEdit").style.display = "inline-block";
    document.getElementById("aN").value = p.name; document.getElementById("aC").value = p.category; document.getElementById("aP").value = p.price;
    document.getElementById("aI").value = (p.images && p.images.length) ? p.images.join(", ") : p.img;
    document.getElementById("aD").value = p.desc || ""; document.getElementById("aOOS").checked = !!p.outOfStock;
    document.getElementById("blAM").querySelector(".bl-box").scrollTop = 0;
  };
  window.blRenderAdm = function() {
    var q = document.getElementById("admSearch") ? document.getElementById("admSearch").value.toLowerCase() : "";
    var list = products.slice().reverse().filter(function(p) { return p.name.toLowerCase().indexOf(q) > -1; });
    document.getElementById("admCnt").textContent = products.length;
    var popIds = JSON.parse(localStorage.getItem("bl_popular_ids") || "null") || Array.of(1, 15, 47, 74, 80, 95);
    var box = document.getElementById("admList"); box.innerHTML = "";
    list.forEach(function(p) {
      var row = document.createElement("div"); row.style.cssText = "display:flex;justify-content:space-between;align-items:center;padding:8px;border-bottom:1px solid #eee;gap:8px;";
      var isPop = popIds.indexOf(p.id) > -1;
      row.innerHTML = '<img src="' + p.img + '"><div style="flex:1;min-width:0"><div style="font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + p.name + '</div><div style="font-size:12px;color:#666">' + p.category + ' • <b>' + p.price + ' грн</b></div></div>';
      var bP = document.createElement("button"); bP.textContent = isPop ? "★ Хіт" : "☆ В хіти"; bP.style.cssText = "padding:6px 8px;border-radius:8px;border:1px solid #f59e0b;background:"+(isPop?"#fef3c7":"#fff")+";color:#b45309;cursor:pointer;font-size:12px;";
      bP.onclick = function() { var c = (JSON.parse(localStorage.getItem("bl_popular_ids")||"null")||Array.of(1,15,47,74,80,95)).slice(0,6); var ix = c.indexOf(p.id); if (ix > -1) { if (c.length > 1) c.splice(ix,1); } else { if (c.length >= 6) c.pop(); c.unshift(p.id); } localStorage.setItem("bl_popular_ids", JSON.stringify(c)); window.blRenderAdm(); };
      var bS = document.createElement("button"); bS.textContent = p.outOfStock ? "Є" : "Немає"; bS.style.cssText = "padding:6px 8px;border-radius:8px;border:1px solid #ddd;cursor:pointer;font-size:12px;";
      bS.onclick = function() { p.outOfStock = !p.outOfStock; saveAll(); window.blRenderAdm(); };
      var bE = document.createElement("button"); bE.textContent = "Редагувати"; bE.style.cssText = "padding:6px 8px;border-radius:8px;border:none;background:#fce7f3;color:#9d174d;cursor:pointer;font-size:12px;font-weight:600;";
      bE.onclick = function() { window.blStartEdit(p.id); };
      var bD = document.createElement("button"); bD.textContent = "✕"; bD.style.cssText = "padding:6px 8px;border-radius:8px;border:none;background:#fee2e2;color:#b91c1c;cursor:pointer;";
      bD.onclick = function() { if (!confirm("Видалити?")) return; products.splice(products.findIndex(function(x){return x.id===p.id;}),1); saveAll(); window.blRenderAdm(); };
      row.appendChild(bP); row.appendChild(bS); row.appendChild(bE); row.appendChild(bD); box.appendChild(row);
    });
  };
  window.blAddNew = function() {
    var n = document.getElementById("aN").value.trim(), c = document.getElementById("aC").value, pr = Number(document.getElementById("aP").value), d = document.getElementById("aD").value.trim(), oos = document.getElementById("aOOS").checked;
    var u = document.getElementById("aI").value.split(",").map(function(s){return s.trim();}).filter(Boolean), all = window.blUp.concat(u);
    if (!n || !pr || !all.length) return alert("Заповніть назву, ціну та фото!");
    if (window.blEditId !== null) {
      var p = products.find(function(x){return x.id === window.blEditId;});
      if (p) { p.name = n; p.category = c; p.price = pr; p.desc = d; p.img = all.at(0); p.images = all; p.outOfStock = oos; }
    } else {
      var nid = products.reduce(function(m,x){return Math.max(m,x.id);},0) + 1;
      products.unshift({ id: nid, name: n, category: c, price: pr, desc: d, img: all.at(0), images: all, outOfStock: oos });
    }
    saveAll(); window.blResetForm(); window.blRenderAdm(); alert("Збережено!");
  };
  function loopUI() {
    if (typeof products === "undefined" || !products.length) return;
    document.querySelectorAll("img").forEach(function(img) {
      if (img.closest("#blPM") || img.closest("#blAM") || img.classList.contains("bl-site-logo")) return;
      var p = products.find(function(x) { return x.img && img.src.indexOf(x.img.split("/").pop()) > -1; });
      if (!p) return;
      img.style.cursor = "pointer";
      var wrap = img.parentElement; if (!wrap) return; wrap.style.position = "relative";
      var old = wrap.querySelector(".bl-stock-badge");
      if (!old || old.dataset.oos !== String(!!p.outOfStock)) {
        if (old) old.remove();
        var tag = document.createElement("div"); tag.dataset.oos = String(!!p.outOfStock);
        tag.className = "bl-stock-badge " + (p.outOfStock ? "bl-oos" : "bl-ins");
        tag.textContent = p.outOfStock ? "Немає в наявності" : "В наявності";
        wrap.appendChild(tag);
      }
    });
    var h2 = Array.from(document.querySelectorAll("h1, h2, h3")).find(function(el){ return el.textContent.trim() === "Популярні товари"; });
    if (h2) {
      var sec = h2.closest("section") || h2.parentElement;
      var grid = sec ? (sec.querySelector("[class*=grid]") || Array.from(sec.querySelectorAll("div")).find(function(d){ return d.children.length >= 3 && d.querySelector("button"); })) : null;
      if (grid && grid.children.item(0)) {
        var ids = (JSON.parse(localStorage.getItem("bl_popular_ids")||"null")||Array.of(1,15,47,74,80,95)).slice(0,6);
        var items = ids.map(function(id){ return products.find(function(x){return x.id===id;}); }).filter(Boolean);
        var sig = items.map(function(x){ return x.id+":"+x.price+":"+(x.outOfStock?1:0); }).join(",");
        if (grid.dataset.popSig !== sig) {
          grid.dataset.popSig = sig; var tpl = grid.children.item(0).cloneNode(true); grid.innerHTML = "";
          items.forEach(function(p){
            var c = tpl.cloneNode(true); var im = c.querySelector("img"); if (im) im.src = p.img;
            var tx = Array.from(c.querySelectorAll("div,span,h3,h4,p")).filter(function(el){ return el.children.length===0 && !el.classList.contains("bl-stock-badge") && el.textContent.trim(); });
            if (tx.length >= 3) { tx.at(0).textContent = p.category; tx.at(1).textContent = p.name; tx.at(2).textContent = p.price + " грн"; }
            var b = c.querySelector("button"); if (b) { b.setAttribute("onclick", "addToCart("+p.id+")"); b.textContent = p.outOfStock ? "Немає в наявності" : "Додати в кошик"; b.disabled = !!p.outOfStock; }
            grid.appendChild(c);
          });
        }
      }
    }
  }
  function initUI() {
    if (document.getElementById("blPM")) return;
    var pm = document.createElement("div"); pm.id = "blPM"; pm.className = "bl-bg"; pm.onclick = function(e){ if(e.target===pm)pm.classList.remove("open"); };
    pm.innerHTML = '<div class="bl-box"><button class="bl-x" id="blX1">✕</button><div class="bl-g"><div id="blSCol"></div><div><span id="blMS" style="padding:4px 12px;border-radius:20px;font-size:13px;font-weight:600"></span><div id="blMC" style="color:#888;font-size:13px;margin-top:8px"></div><h2 id="blMN" style="margin:6px 0 12px;font-size:22px"></h2><div id="blMP" style="font-size:26px;font-weight:800;color:#db2777;margin-bottom:16px"></div><button id="blMA" style="width:100%;padding:14px;background:#ec4899;color:#fff;border:none;border-radius:12px;font-size:16px;font-weight:700;cursor:pointer">Додати в кошик</button><div style="margin-top:16px;padding-top:14px;border-top:1px solid #eee;line-height:1.6;white-space:pre-line"><div style="font-weight:700;margin-bottom:6px">Опис товару:</div><div id="blMD"></div></div></div></div></div>';
    document.body.appendChild(pm); document.getElementById("blX1").onclick = function(){ pm.classList.remove("open"); };
    var am = document.createElement("div"); am.id = "blAM"; am.className = "bl-bg"; am.onclick = function(e){ if(e.target===am)am.classList.remove("open"); };
    am.innerHTML = '<div class="bl-box"><button class="bl-x" id="blX2">✕</button><h2 style="margin-top:0;color:#9d174d">🔐 Панель власника BagLover</h2><div style="background:#fdf2f8;padding:16px;border-radius:14px;margin-bottom:18px"><h3 id="admFormTitle" style="margin:0 0 10px">+ Додати новий товар</h3><input id="aN" class="bl-in" placeholder="Назва товару"><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><input id="aC" class="bl-in" placeholder="Категорія"><input id="aP" type="number" class="bl-in" placeholder="Ціна (грн)"></div><input id="aI" class="bl-in" placeholder="Посилання на фото (через кому)"><input type="file" accept="image/*" multiple class="bl-in" id="aF"><textarea id="aD" rows="3" class="bl-in" placeholder="Повний опис товару..."></textarea><label style="display:flex;align-items:center;gap:8px;margin-bottom:12px;font-size:14px"><input type="checkbox" id="aOOS"> Немає в наявності</label><div style="display:flex;gap:10px"><button id="aAddBtn" class="bl-btn" style="flex:1">Опублікувати</button><button id="aCancelEdit" style="display:none;padding:11px 16px;border-radius:12px;border:1px solid #ccc;background:#fff;cursor:pointer">Скасувати</button></div></div><h3>Товари (<span id="admCnt">0</span>)</h3><input id="admSearch" class="bl-in" placeholder="🔍 Пошук..." oninput="blRenderAdm()"><div id="admList" style="max-height:280px;overflow-y:auto"></div></div>';
    document.body.appendChild(am); document.getElementById("blX2").onclick = function(){ am.classList.remove("open"); };
    document.getElementById("aF").onchange = function(){ window.blReadF(this); }; document.getElementById("aAddBtn").onclick = window.blAddNew; document.getElementById("aCancelEdit").onclick = window.blResetForm;
    var bar = document.createElement("div"); bar.style.cssText = "text-align:center;padding:20px;background:#fdf2f8;border-top:1px solid #fbcfe8;margin-top:40px;";
    var btn = document.createElement("button"); btn.className = "bl-btn"; btn.textContent = "🔐 Панель власника"; btn.onclick = window.blOpenAdmin;
    bar.appendChild(btn); document.body.appendChild(bar); setInterval(loopUI, 120);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initUI); else initUI();
  document.addEventListener("click", function(e) {
    if (e.target.closest("button, a, nav, header, footer, input, select, textarea, #blPM, #blAM")) return;
    var el = e.target, card = null;
    for (var i = 0; i < 4 && el && el !== document.body; i++) {
      if (el.querySelector && el.querySelector(".bl-stock-badge") && el.querySelectorAll(".bl-stock-badge").length === 1) { card = el; break; }
      el = el.parentElement;
    }
    if (!card) return;
    var img = card.querySelector("img"); if (!img || !img.src) return;
    var p = products.find(function(x) { return x.img && img.src.indexOf(x.img.split("/").pop()) > -1; });
    if (p) { e.preventDefault(); e.stopPropagation(); window.blOpenP(p.id); }
  }, true);
})();

(function(){
  setInterval(function(){
    if (typeof products === "undefined") return;
    var cats = [];
    products.forEach(function(x){ if (x.category && cats.indexOf(x.category) === -1) cats.push(x.category); });
    var allBtn = Array.from(document.querySelectorAll("button")).find(function(b){ return b.textContent.trim() === "Усі"; });
    if (!allBtn || !allBtn.parentElement) return;
    var bar = allBtn.parentElement;
    var existing = Array.from(bar.querySelectorAll("button")).map(function(b){ return b.textContent.trim(); });
    cats.forEach(function(c){
      if (existing.indexOf(c) === -1) {
        var nb = allBtn.cloneNode(true);
        nb.textContent = c;
        nb.className = allBtn.className;
        nb.onclick = function(){
          if (typeof currentCategory !== "undefined") currentCategory = c;
          if (typeof renderProducts === "function") renderProducts();
        };
        bar.appendChild(nb);
      }
    });
  }, 800);
})();

(function(){
  localStorage.removeItem("bl_custom_products");
  var origAdm = window.blOpenAdmin;
  window.blOpenAdmin = function(){
    origAdm();
    var h2 = document.getElementById("blAM") ? document.getElementById("blAM").querySelector("h2") : null;
    if (!h2 || document.getElementById("blSyncBtn")) return;
    var bar = document.createElement("div");
    bar.style.cssText = "background:#eff6ff;border:1px solid #bfdbfe;padding:12px 14px;border-radius:12px;margin:12px 0;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;";
    bar.innerHTML = '<div style="font-size:13px;color:#1e3a8a"><b>Синхронізація з Prom.ua (YML):</b><br>Автоматично підтягує нові товари, ціни, наявність і ракурси</div>';
    var btn = document.createElement("button");
    btn.id = "blSyncBtn";
    btn.textContent = "🔄 Оновити з Prom.ua";
    btn.style.cssText = "background:#2563eb;color:#fff;border:none;padding:9px 14px;border-radius:10px;cursor:pointer;font-weight:600;font-size:13px;";
    btn.onclick = function(){ localStorage.removeItem("bl_custom_products"); location.reload(); };
    bar.appendChild(btn);
    h2.insertAdjacentElement("afterend", bar);
  };
})();
