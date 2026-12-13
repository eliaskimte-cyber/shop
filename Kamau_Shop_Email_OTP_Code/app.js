const WHATSAPP_NUMBER="254102525574";
let PRODUCTS=[];
const money=n=>n===null||n===undefined?"Price on request":"KSh "+Number(n).toLocaleString("en-KE");
const getCart=()=>JSON.parse(localStorage.getItem("kamauCart")||"[]");
const saveCart=c=>{localStorage.setItem("kamauCart",JSON.stringify(c));updateCartCount();renderCart();};
const updateCartCount=()=>{const el=document.getElementById("cartCount");if(el)el.textContent=getCart().reduce((s,x)=>s+x.qty,0);};
const discountInfo=p=>p.originalPrice>p.sellingPrice?{amount:p.originalPrice-p.sellingPrice,pct:Math.round((p.originalPrice-p.sellingPrice)/p.originalPrice*100)}:null;
function productCard(p){
 const d=discountInfo(p);
 return `<article class="product-card"><a href="product.html?id=${p.id}"><img src="${p.image}" alt="${p.name}" loading="lazy"><div class="product-info"><div class="category">${p.category}</div><div class="product-name">${p.name}</div><div><span class="price">${money(p.sellingPrice)}</span>${d?`<span class="old-price">${money(p.originalPrice)}</span><span class="discount">${d.pct}% OFF</span>`:""}</div><div class="review-line rating-static" aria-label="4 out of 5 stars"><span>★★★★☆</span></div></div></a><div class="product-info" style="padding-top:0"><div class="card-actions"><a class="small-btn secondary" href="product.html?id=${p.id}">Details</a><button class="small-btn primary" onclick="addToCart(${p.id})">Add to cart</button></div></div></article>`;
}
function addToCart(id,variant="Confirm option",qty=1){const cart=getCart();const item=cart.find(x=>x.id===id&&x.variant===variant);if(item)item.qty+=qty;else cart.push({id,variant,qty});saveCart(cart);alert("Added to your cart.");}
function changeQty(id,variant,delta){let c=getCart();const x=c.find(i=>i.id===id&&i.variant===variant);if(x)x.qty+=delta;c=c.filter(i=>i.qty>0);saveCart(c);}
function removeCartItem(id,variant){saveCart(getCart().filter(x=>!(x.id===id&&x.variant===variant)));}
function renderCart(){
 const box=document.getElementById("cartContents");if(!box||!PRODUCTS.length)return;
 const cart=getCart();if(!cart.length){box.innerHTML='<p class="empty">Your cart is empty. Browse the collection and add something you like.</p>';return;}
 let total=0;const rows=cart.map(x=>{const p=PRODUCTS.find(p=>p.id===x.id);if(!p)return "";if(p.sellingPrice!==null)total+=p.sellingPrice*x.qty;return `<div class="cart-row"><div><b>${p.name}</b><div class="muted">${x.variant} · ${money(p.sellingPrice)} each</div></div><div class="qty-controls"><button onclick="changeQty(${p.id},'${x.variant}',-1)">−</button>${x.qty}<button onclick="changeQty(${p.id},'${x.variant}',1)">+</button><button onclick="removeCartItem(${p.id},'${x.variant}')">Remove</button></div><b>${p.sellingPrice===null?"Price on request":money(p.sellingPrice*x.qty)}</b></div>`}).join("");
 box.innerHTML=rows+`<div class="cart-total"><span>Known-price subtotal</span><span>${total?money(total):"To be confirmed"}</span></div><p class="notice">Any price marked “Price on request” and the delivery fee will be confirmed on WhatsApp.</p><button class="checkout-btn" onclick="startCheckout(getCart())">Continue to checkout →</button>`;
}
function ensureCartDrawer(){
 let mount=document.getElementById("cartDrawerMount");if(!mount)return;
 if(document.getElementById("cartDrawer"))return;
 mount.innerHTML=`<div class="drawer-backdrop" id="cartBackdrop" onclick="closeCart()"></div><aside class="cart-drawer" id="cartDrawer" aria-label="Shopping cart"><div class="drawer-head"><div><small>YOUR SELECTION</small><h2>Your cart</h2></div><button type="button" aria-label="Close cart" onclick="closeCart()">×</button></div><div id="cartContents" class="cart-box"></div></aside>`;
}
function openCart(){ensureCartDrawer();renderCart();document.getElementById("cartBackdrop")?.classList.add("show");document.getElementById("cartDrawer")?.classList.add("show");document.body.classList.add("drawer-open");}
function closeCart(){document.getElementById("cartBackdrop")?.classList.remove("show");document.getElementById("cartDrawer")?.classList.remove("show");document.body.classList.remove("drawer-open");}
function ensureChatWidget(){
 const mount=document.getElementById("chatWidgetMount");if(!mount||document.getElementById("kamauChat"))return;
 mount.innerHTML=`<button class="chat-launch" id="chatLaunch" onclick="toggleChat()"><span class="chat-icon">●</span><span><b>Chat with us</b><small>Kamau Shop Assistant</small></span></button><section class="chat-panel" id="kamauChat" aria-label="Kamau Shop assistant"><header><div class="chat-avatar">K</div><div><b>Kamau Shop Assistant</b><small>Here to help with your order</small></div><button onclick="toggleChat()" aria-label="Close chat">×</button></header><div class="chat-messages" id="chatMessages"><div class="bot-message">Hi! 👋 Welcome to Kamau Shop. Ask me about shoes, clothes, prices, sizes, delivery or how to order.</div></div><div class="chat-quick"><button onclick="chatQuick('How do I order?')">How to order</button><button onclick="chatQuick('How does delivery work?')">Delivery</button><button onclick="chatQuick('Can I confirm shoe sizes?')">Sizes</button></div><form class="chat-input" onsubmit="sendChat(event)"><input id="chatText" placeholder="Type your question..." autocomplete="off" required><button aria-label="Send message">➤</button></form><p class="chat-disclaimer">Automated shop helper · Confirm stock and final prices with us on WhatsApp.</p></section>`;
}
function toggleChat(){document.getElementById("kamauChat")?.classList.toggle("show");}
function chatQuick(q){document.getElementById("chatText").value=q;sendChat(new Event('submit'));}
function sendChat(e){e.preventDefault();const input=document.getElementById("chatText");if(!input)return;const q=input.value.trim();if(!q)return;addChatMessage(q,'user');input.value='';const a=shopAnswer(q);setTimeout(()=>addChatMessage(a,'bot'),220);}
function addChatMessage(t,who){const box=document.getElementById("chatMessages");if(!box)return;const d=document.createElement('div');d.className=who==='user'?'user-message':'bot-message';d.textContent=t;box.appendChild(d);box.scrollTop=box.scrollHeight;}
function shopAnswer(q){const t=q.toLowerCase();if(/price|cost|how much|discount/.test(t))return 'Prices are shown on each product card when available. Some new shoes are marked “Price on request”. I cannot confirm a final price or discount; please ask the shop on WhatsApp: 0102525574.';if(/size|colour|color|available|stock/.test(t))return 'Choose the size or colour shown on the product page. Availability can change, so Kamau Shop will confirm your exact size and colour on WhatsApp before payment.';if(/deliver|shipping|county|town/.test(t))return 'We accept delivery enquiries across Kenya. Enter your county, town, area and street during checkout. The shop will confirm the delivery option, fee and timing on WhatsApp.';if(/order|buy|purchase|cart|checkout/.test(t))return 'Tap a product, choose your size or option, then tap Buy Now. Enter customer details, delivery details, review your order and send it to Kamau Shop on WhatsApp. Wait for confirmation before paying.';if(/return|refund|exchange/.test(t))return 'For returns, exchanges or refunds, please contact Kamau Shop directly on WhatsApp so the shop can confirm its current policy for your order.';if(/human|person|owner|talk|whatsapp|contact/.test(t))return 'You can speak directly with Kamau Shop on WhatsApp: 0102525574. Tap the WhatsApp contact link at the bottom of the website.';return 'I can help with Kamau Shop products, prices shown on the site, sizes, delivery and ordering. For personal questions, exact stock, final prices or special requests, message Kamau Shop on WhatsApp: 0102525574.';}
function ensureCheckoutModal(){
 if(document.getElementById("checkoutModal"))return;
 const modal=document.createElement("div");modal.id="checkoutModal";modal.className="checkout-overlay";modal.innerHTML=`
 <section class="checkout-modal" role="dialog" aria-modal="true" aria-labelledby="checkoutTitle">
  <button class="checkout-close" type="button" aria-label="Close checkout" onclick="closeCheckout()">×</button>
  <div class="checkout-progress"><span class="step active" data-step="1">1 · Customer</span><span class="step" data-step="2">2 · Delivery</span><span class="step" data-step="3">3 · Review & pay</span></div>
  <form id="checkoutForm">
   <div class="checkout-panel" data-panel="1"><h2 id="checkoutTitle">Customer details</h2><p class="checkout-hint">Step 1 of 3 · Who will receive this order?</p>
    <div class="checkout-fields two"><label>Full name *<input name="fullName" autocomplete="name" required placeholder="First name and last name"></label><label>Phone number *<input name="phone" autocomplete="tel" required inputmode="tel" placeholder="07xx xxx xxx"></label></div>
    <div class="checkout-summary" id="checkoutItems1"></div><button class="checkout-next" type="button" onclick="checkoutNext(2)">Continue to delivery details</button>
   </div>
   <div class="checkout-panel" data-panel="2" hidden><h2>Delivery details</h2><p class="checkout-hint">Step 2 of 3 · Help us find you easily. Delivery fee will be confirmed on WhatsApp.</p>
    <div class="checkout-fields two"><label>County *<select name="county" required><option value="">Choose county</option>${["Baringo","Bomet","Bungoma","Busia","Elgeyo-Marakwet","Embu","Garissa","Homa Bay","Isiolo","Kajiado","Kakamega","Kericho","Kiambu","Kilifi","Kirinyaga","Kisii","Kisumu","Kitui","Kwale","Laikipia","Lamu","Machakos","Makueni","Mandera","Marsabit","Meru","Migori","Mombasa","Murang'a","Nairobi","Nakuru","Nandi","Narok","Nyamira","Nyandarua","Nyeri","Samburu","Siaya","Taita-Taveta","Tana River","Tharaka-Nithi","Trans Nzoia","Turkana","Uasin Gishu","Vihiga","Wajir","West Pokot"].map(c=>`<option>${c}</option>`).join("")}</select></label><label>Town / city *<input name="town" required placeholder="e.g. Nakuru, Nairobi, Mombasa"></label>
    <label>Area / estate *<input name="area" required placeholder="e.g. CBD, Section 58, Milimani"></label><label>Street / road *<input name="street" required placeholder="Street or road name"></label></div>
    <label class="full-field">Extra delivery instructions <textarea name="instructions" rows="3" placeholder="Landmark, building, floor, gate or preferred meeting point (optional)"></textarea></label>
    <div class="checkout-actions"><button class="checkout-back" type="button" onclick="checkoutNext(1)">Back</button><button class="checkout-next" type="button" onclick="checkoutNext(3)">Review order</button></div>
   </div>
   <div class="checkout-panel" data-panel="3" hidden><h2>Review your order</h2><p class="checkout-hint">Step 3 of 3 · Check your details and choose how you prefer to pay.</p>
    <div id="checkoutReview" class="checkout-review"></div>
    <label class="full-field">Payment preference *<select name="payment" required><option value="">Choose preference</option><option> M-Pesa after Kamau Shop confirms the order</option><option>Cash on delivery, if available</option><option>Discuss payment with Kamau Shop</option></select></label>
    <p class="payment-warning">No payment is collected on this website. Send your order on WhatsApp first. Kamau Shop will confirm stock, delivery fee, final total and payment instructions before you pay.</p>
    <div class="checkout-actions"><button class="checkout-back" type="button" onclick="checkoutNext(2)">Back</button><button class="checkout-next whatsapp-confirm" type="button" onclick="confirmCheckout()">Confirm order on WhatsApp</button></div>
   </div>
  </form>
 </section>`;
 modal.addEventListener("click",e=>{if(e.target===modal)closeCheckout();});document.body.appendChild(modal);
}
let checkoutItems=[];
function startCheckout(items){
 closeCart();
 checkoutItems=items.map(x=>({...x})).filter(x=>PRODUCTS.some(p=>p.id===x.id));
 if(!checkoutItems.length){alert("Your cart is empty.");return;}
 ensureCheckoutModal();const form=document.getElementById("checkoutForm");form.reset();
 checkoutNext(1);document.getElementById("checkoutItems1").innerHTML=checkoutSummaryHTML();
 document.getElementById("checkoutModal").classList.add("open");document.body.classList.add("modal-open");
}
function closeCheckout(){const m=document.getElementById("checkoutModal");if(m)m.classList.remove("open");document.body.classList.remove("modal-open");}
function checkoutNext(step){
 const form=document.getElementById("checkoutForm");
 if(step===2&&!form.querySelector('[name="fullName"]').reportValidity())return;
 if(step===2&&!form.querySelector('[name="phone"]').reportValidity())return;
 if(step===3){for(const n of ["county","town","area","street"]){if(!form.querySelector(`[name="${n}"]`).reportValidity())return;}}
 document.querySelectorAll(".checkout-panel").forEach(p=>p.hidden=Number(p.dataset.panel)!==step);
 document.querySelectorAll(".checkout-progress .step").forEach(s=>{s.classList.toggle("active",Number(s.dataset.step)===step);s.classList.toggle("done",Number(s.dataset.step)<step);});
 if(step===3)renderCheckoutReview();
}
function checkoutSummaryHTML(){
 let subtotal=0;const rows=checkoutItems.map(x=>{const p=PRODUCTS.find(y=>y.id===x.id);if(!p)return "";if(p.sellingPrice!==null)subtotal+=p.sellingPrice*x.qty;return `<div class="checkout-item"><span>${p.name} <small>${x.variant} × ${x.qty}</small></span><b>${p.sellingPrice===null?"Price on request":money(p.sellingPrice*x.qty)}</b></div>`}).join("");
 return `${rows}<div class="checkout-total"><span>Known-price subtotal</span><b>${subtotal?money(subtotal):"To be confirmed"}</b></div>`;
}
function renderCheckoutReview(){
 const f=document.getElementById("checkoutForm");const v=Object.fromEntries(new FormData(f).entries());
 document.getElementById("checkoutReview").innerHTML=`${checkoutSummaryHTML()}<div class="review-details"><b>${v.fullName}</b><br>${v.phone}<br>${v.town}, ${v.county}<br>${v.area}, ${v.street}${v.instructions?`<br>${v.instructions}`:""}</div>`;
}
async function confirmCheckout(){
 const f=document.getElementById("checkoutForm");
 if(!f.querySelector('[name="payment"]').reportValidity())return;
 const v=Object.fromEntries(new FormData(f).entries());
 const waWindow=window.open("about:blank","_blank");
 const lines=checkoutItems.map(x=>{const p=PRODUCTS.find(y=>y.id===x.id);return p?`• ${p.name} (${x.variant}) × ${x.qty} — ${p.sellingPrice===null?"Price on request":money(p.sellingPrice*x.qty)}`:""}).filter(Boolean);
 const subtotal=checkoutItems.reduce((s,x)=>{const p=PRODUCTS.find(y=>y.id===x.id);return s+(p&&p.sellingPrice!==null?p.sellingPrice*x.qty:0)},0);
 const pendingPrices=checkoutItems.some(x=>{const p=PRODUCTS.find(y=>y.id===x.id);return p&&p.sellingPrice===null;});
 let orderId="Not yet assigned";
 const sb=window.kamauSupabase;
 if(sb){
   try{
     const {data:{user},error:userError}=await sb.auth.getUser();if(userError||!user)throw new Error('Please sign in again before placing your order.');
     const {data:order,error:orderError}=await sb.from('orders').insert({user_id:user.id,total_amount:subtotal,status:'pending_confirmation',customer_name:v.fullName,phone:v.phone,delivery_details:{county:v.county,town:v.town,area:v.area,street:v.street,instructions:v.instructions||'',payment_preference:v.payment.trim()},contains_price_on_request:pendingPrices}).select('id').single();
     if(orderError)throw orderError;orderId=order.id;
     const rows=checkoutItems.map(x=>{const p=PRODUCTS.find(y=>y.id===x.id);return {order_id:order.id,product_id:p.id,product_name:p.name,variant:x.variant,quantity:x.qty,unit_price:p.sellingPrice}});
     const {error:itemError}=await sb.from('order_items').insert(rows);if(itemError)throw itemError;
   }catch(err){if(waWindow)waWindow.close();alert('Your order was not saved yet: '+err.message+'\nPlease try again or contact us on WhatsApp.');return;}
 }
 const msg=`Hello Kamau Shop! I would like to place this order:\n\nORDER REFERENCE: ${orderId}\n\n${lines.join("\n")}\n\nKNOWN-PRICE SUBTOTAL: ${subtotal?money(subtotal):"To be confirmed"}\n${pendingPrices?"Some selected items have prices to be confirmed by the shop.\n":""}Delivery fee: Please confirm\n\nCUSTOMER DETAILS\nName: ${v.fullName}\nPhone: ${v.phone}\nCounty: ${v.county}\nTown/city: ${v.town}\nArea/estate: ${v.area}\nStreet/road: ${v.street}\nExtra instructions: ${v.instructions||"None"}\nPayment preference: ${v.payment.trim()}\n\nPlease confirm product availability, delivery fee, final total and official payment instructions. I will wait for your confirmation before paying.`;
 const waUrl=`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;if(waWindow){waWindow.location.href=waUrl}else{alert("Your order has been saved. Please allow pop-ups to open WhatsApp.");}
}
function initHeroSlider(){
 const img=document.getElementById("heroSlideImage");if(!img||!PRODUCTS.length)return;
 const caption=document.getElementById("heroSlideCaption"),dots=document.getElementById("heroSlideDots");
 const picks=PRODUCTS.slice(0,PRODUCTS.length);let index=0;
 const show=i=>{const p=picks[i];img.classList.add("fade");setTimeout(()=>{img.src=p.image;img.alt=p.name;caption.innerHTML=`${p.name.toUpperCase()}<br><b>${p.category.toUpperCase()}</b>`;dots.innerHTML=picks.map((_,n)=>`<button type="button" aria-label="Show featured item ${n+1}" class="${n===i?"active":""}" onclick="window.kamauHeroGo(${n})"></button>`).join("");img.classList.remove("fade");},180);index=i;};
 window.kamauHeroGo=i=>{show((i+picks.length)%picks.length);restart();};
 let timer=setInterval(()=>show((index+1)%picks.length),3200);
 function restart(){clearInterval(timer);timer=setInterval(()=>show((index+1)%picks.length),3200);}
 show(0);
}
async function initShop(){
 const res=await fetch("products.json");const fallback=await res.json();PRODUCTS=fallback;
 if(window.kamauSupabase){try{const {data,error}=await window.kamauSupabase.from('products').select('id,slug,name,category,selling_price,original_price,variants,image,description').eq('is_active',true).order('id');if(!error&&data&&data.length)PRODUCTS=data.map(p=>({id:p.id,slug:p.slug,name:p.name,category:p.category,sellingPrice:p.selling_price,originalPrice:p.original_price,variants:p.variants,image:p.image,description:p.description}))}catch(e){console.warn('Using local catalogue fallback',e.message)}}
 updateCartCount();ensureCartDrawer();ensureChatWidget();
 const grid=document.getElementById("productGrid");
 if(grid){
  let filter="All",query="";
  const draw=()=>{const items=PRODUCTS.filter(p=>(filter==="All"||p.category===filter)&&p.name.toLowerCase().includes(query));grid.innerHTML=items.map(productCard).join("");document.getElementById("resultCount").textContent=`${items.length} products`;};
  document.querySelectorAll("[data-filter]").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll("[data-filter]").forEach(x=>x.classList.remove("active"));b.classList.add("active");filter=b.dataset.filter;draw();}));
  document.querySelectorAll(".nav [data-category]").forEach(a=>a.addEventListener("click",()=>{filter=a.dataset.category;document.querySelectorAll("[data-filter]").forEach(x=>x.classList.toggle("active",x.dataset.filter===filter));draw();}));
  document.getElementById("searchForm").addEventListener("submit",e=>{e.preventDefault();query=document.getElementById("searchInput").value.trim().toLowerCase();draw();document.getElementById("products").scrollIntoView();});
  document.getElementById("searchInput").addEventListener("input",e=>{query=e.target.value.trim().toLowerCase();draw();});
  draw();renderCart();
 }
 initHeroSlider();
 const y=document.getElementById("year");if(y)y.textContent=new Date().getFullYear();
}
document.addEventListener("DOMContentLoaded",()=>initShop().catch(e=>console.error("Kamau Shop could not load products",e)));
