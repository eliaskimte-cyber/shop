(function(){
  const cfg=window.KAMAU_SUPABASE_CONFIG||{};
  const configured=cfg.url&&cfg.anonKey&&!cfg.url.includes('YOUR_')&&!cfg.anonKey.includes('YOUR_');
  let sb=null, currentUser=null;
  const $=s=>document.querySelector(s);
  function gateMarkup(){return `<section class="ks-auth-screen" id="ksAuthScreen"><div class="ks-auth-card"><div class="ks-logo"><span>K</span><div>KAMAU <b>SHOP</b><small>SHOP SMART, LIVE BETTER</small></div></div><div class="ks-auth-copy"><span class="ks-eyebrow">WELCOME TO KAMAU SHOP</span><h1 id="ksAuthTitle">Sign in to continue</h1><p id="ksAuthSubtitle">Your style starts here. Sign in to shop our latest collection.</p></div><div class="ks-auth-tabs"><button class="active" id="ksLoginTab">Log in</button><button id="ksSignupTab">Create account</button></div><form id="ksAuthForm"><div id="ksNameWrap" hidden><label>Full name<input id="ksName" autocomplete="name" placeholder="Your full name"></label></div><label>Email address<input id="ksEmail" type="email" autocomplete="email" placeholder="you@example.com" required></label><div id="ksPhoneWrap" hidden><label>Phone number<input id="ksPhone" type="tel" autocomplete="tel" placeholder="07xx xxx xxx"></label></div><label>Password<input id="ksPassword" type="password" autocomplete="current-password" minlength="8" placeholder="At least 8 characters" required></label><button class="ks-auth-submit" id="ksSubmit" type="submit">Log in securely</button><button class="ks-forgot" id="ksForgot" type="button">Forgot password?</button><p class="ks-auth-message" id="ksAuthMessage" role="status"></p></form><div class="ks-auth-foot">Secure customer accounts · Kenya delivery · WhatsApp support</div><p class="ks-admin-link"><a href="admin.html">Shop owner? Open admin login</a></p></div></section>`}
  function showMessage(msg,error=false){const el=$('#ksAuthMessage');if(el){el.textContent=msg;el.className='ks-auth-message '+(error?'error':'success')}}
  function showVerification(email){
    const card=$('.ks-auth-card'); if(!card)return;
    card.innerHTML=`<div class="ks-logo"><span>K</span><div>KAMAU <b>SHOP</b><small>SHOP SMART, LIVE BETTER</small></div></div>
      <div style="width:58px;height:58px;margin:24px auto 14px;border-radius:50%;display:grid;place-items:center;background:#fff0e8;color:#f36b2b;font-size:28px" aria-hidden="true">✉</div>
      <div class="ks-auth-copy"><span class="ks-eyebrow">EMAIL VERIFICATION</span><h1>Enter your 6-digit code</h1><p>We sent a verification code to:</p><p style="font-weight:800;color:#222;overflow-wrap:anywhere">${escapeHtml(email)}</p></div>
      <form id="ksOtpForm" style="margin-top:22px">
        <label for="ksOtpCode">Verification code</label>
        <input id="ksOtpCode" name="token" type="text" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" minlength="6" placeholder="000000" required style="width:100%;box-sizing:border-box;text-align:center;letter-spacing:12px;font-size:27px;font-weight:900;padding:15px 10px;margin:8px 0 12px;border:1px solid #ddd;border-radius:9px">
        <button class="ks-auth-submit" id="ksVerifyCode" type="submit">Verify account</button>
      </form>
      <p class="ks-auth-message" id="ksVerifyMessage" role="status">Check your inbox, including Spam or Promotions.</p>
      <button class="ks-forgot" id="ksResendCode" type="button">Resend verification code</button>
      <button class="ks-verify-back" id="ksBackToLogin" type="button" style="display:block;margin:14px auto 0;border:0;background:none;text-decoration:underline;cursor:pointer;color:#555">Back to log in</button>
      <div class="ks-auth-foot">Secure customer accounts · Kenya delivery · WhatsApp support</div>`;
    const code=$('#ksOtpCode');
    code.addEventListener('input',()=>{code.value=code.value.replace(/\D/g,'').slice(0,6)});
    $('#ksOtpForm').onsubmit=async e=>{
      e.preventDefault();
      const token=code.value.trim(),button=$('#ksVerifyCode'),message=$('#ksVerifyMessage');
      if(!/^\d{6}$/.test(token)){message.textContent='Please enter all 6 digits.';message.className='ks-auth-message error';return}
      button.disabled=true;button.textContent='Verifying…';message.textContent='';
      try{
        const {data,error}=await sb.auth.verifyOtp({email,token,type:'signup'});
        if(error)throw error;
        if(!data.user)throw new Error('The code was accepted, but the account could not be loaded. Please log in.');
        await activate(data.user);
      }catch(err){message.textContent=err.message||'That code could not be verified. Check it and try again.';message.className='ks-auth-message error'}
      finally{if($('#ksVerifyCode')){button.disabled=false;button.textContent='Verify account'}}
    };
    $('#ksResendCode').onclick=async()=>{
      const button=$('#ksResendCode'),message=$('#ksVerifyMessage');button.disabled=true;button.textContent='Sending…';
      try{
        const {error}=await sb.auth.resend({type:'signup',email});
        if(error)throw error;
        message.textContent='A new 6-digit code has been requested. Check your inbox and Spam folder.';message.className='ks-auth-message success';
      }catch(err){message.textContent=err.message||'Could not resend the code. Please try again.';message.className='ks-auth-message error'}
      finally{button.disabled=false;button.textContent='Resend verification code'}
    };
    $('#ksBackToLogin').onclick=()=>location.reload();
    code.focus();
  }
  function setMode(mode){const signup=mode==='signup';$('#ksLoginTab').classList.toggle('active',!signup);$('#ksSignupTab').classList.toggle('active',signup);$('#ksAuthTitle').textContent=signup?'Create your account':'Sign in to continue';$('#ksAuthSubtitle').textContent=signup?'Join Kamau Shop and keep track of your orders.':'Your style starts here. Sign in to shop our latest collection.';$('#ksNameWrap').hidden=!signup;$('#ksPhoneWrap').hidden=!signup;$('#ksName').required=signup;$('#ksPhone').required=signup;$('#ksPassword').autocomplete=signup?'new-password':'current-password';$('#ksSubmit').textContent=signup?'Create account':'Log in securely';$('#ksForgot').hidden=signup;showMessage('')}
  async function profile(user){const {data,error}=await sb.from('profiles').select('full_name,role,account_status').eq('id',user.id).single();if(error)throw error;return data}
  async function logActivity(user,eventType,details={}){try{await sb.from('customer_activity').insert({user_id:user.id,event_type:eventType,details});}catch(e){console.warn('Activity log:',e.message)}}
  async function activate(user){currentUser=user;try{const p=await profile(user);if(p.account_status==='suspended'){await sb.auth.signOut();throw new Error('This account is suspended. Please contact Kamau Shop on WhatsApp.')}if(p.role==='admin'&&location.pathname.endsWith('admin.html')){document.body.classList.add('ks-authenticated');const gate=$('#ksAuthScreen');if(gate)gate.remove();startHeartbeat(user);window.dispatchEvent(new Event('kamau-admin-ready'));return}if(location.pathname.endsWith('admin.html')&&p.role!=='admin'){await sb.auth.signOut();throw new Error('This account does not have administrator access.')}document.body.classList.add('ks-authenticated');const gate=$('#ksAuthScreen');if(gate)gate.remove();await sb.from('profiles').update({last_seen_at:new Date().toISOString()}).eq('id',user.id);await logActivity(user,'login',{page:location.pathname});if(!location.pathname.endsWith('admin.html'))addAccountControl(p);startHeartbeat(user)}catch(e){document.body.classList.remove('ks-authenticated');if($('#ksAuthScreen'))showMessage(e.message,true)}}
  function addAccountControl(p){const header=$('.site-header');if(!header||$('#ksAccountControl'))return;const b=document.createElement('div');b.id='ksAccountControl';b.className='ks-account-control';b.innerHTML=`<a href="my-orders.html">My account & orders</a><span>Hi, ${escapeHtml(p.full_name||currentUser.email||'Customer')}</span><button type="button" id="ksLogout">Log out</button>`;header.appendChild(b);$('#ksLogout').onclick=async()=>{await logActivity(currentUser,'logout');await sb.auth.signOut();location.href='index.html'}}
  function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  function startHeartbeat(user){const beat=()=>sb.from('profiles').update({last_seen_at:new Date().toISOString()}).eq('id',user.id);beat();setInterval(beat,60000)}
  async function init(){
    if(!document.querySelector('main'))return;
    document.body.insertAdjacentHTML('afterbegin',gateMarkup());
    if(!configured){showMessage('Setup needed: add your Supabase Project URL and anon key in supabase-config.js. See SUPABASE_SETUP.md.',true);$('#ksSubmit').disabled=true;$('#ksForgot').disabled=true;$('#ksLoginTab').disabled=true;$('#ksSignupTab').disabled=true;return}
    if(!window.supabase){showMessage('The secure login service could not load. Check your internet connection and refresh.',true);return}
    sb=window.supabase.createClient(cfg.url,cfg.anonKey);window.kamauSupabase=sb;
    $('#ksLoginTab').onclick=()=>setMode('login');$('#ksSignupTab').onclick=()=>setMode('signup');
    $('#ksAuthForm').onsubmit=async e=>{e.preventDefault();const signup=$('#ksSignupTab').classList.contains('active');const email=$('#ksEmail').value.trim();const password=$('#ksPassword').value;const btn=$('#ksSubmit');btn.disabled=true;btn.textContent='Please wait…';showMessage('');try{if(signup){const full_name=$('#ksName').value.trim(),phone=$('#ksPhone').value.trim();const {data,error}=await sb.auth.signUp({email,password,options:{data:{full_name,phone}}});if(error)throw error;if(data.session){await activate(data.user)}else showMessage('Account created. Check your email for the confirmation link, then log in.')}else{const {data,error}=await sb.auth.signInWithPassword({email,password});if(error)throw error;await activate(data.user)}}catch(err){showMessage(err.message||'Unable to complete that request.',true)}finally{btn.disabled=false;btn.textContent=signup?'Create account':'Log in securely'}};
    $('#ksForgot').onclick=async()=>{const email=$('#ksEmail').value.trim();if(!email){showMessage('Enter your email address first.',true);return}const {error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});showMessage(error?error.message:'If an account exists for this email, a password reset link has been sent.',!!error)};
    const {data:{session}}=await sb.auth.getSession();if(session)await activate(session.user);sb.auth.onAuthStateChange((event,session)=>{if(event==='SIGNED_IN'&&session&&!document.body.classList.contains('ks-authenticated'))activate(session.user)});
  }
  window.kamauRequireAdmin=async()=>{if(!sb){if(configured&&window.supabase)sb=window.supabase.createClient(cfg.url,cfg.anonKey);else return {error:'Supabase is not configured.'}}const {data:{user}}=await sb.auth.getUser();if(!user)return {error:'Please sign in first.'};try{const p=await profile(user);if(p.role!=='admin'||p.account_status!=='active')return {error:'Administrator access is required.'};return {user,profile:p,client:sb}}catch(e){return {error:e.message}}};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
