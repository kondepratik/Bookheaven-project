const Auth = (() => {
  const KEY="bookhaven_session"; let callbacks=[];
  const getSession=()=>{try{return JSON.parse(localStorage.getItem(KEY));}catch{return null;}};
  const isAdmin=(s=getSession())=>!!s && (s.role==="admin" || (window.BOOKHAVEN_CONFIG.ADMIN_EMAILS||[]).map(x=>x.toLowerCase()).includes((s.email||"").toLowerCase()));
  const apply=s=>{ if(s) localStorage.setItem(KEY,JSON.stringify(s)); else localStorage.removeItem(KEY); callbacks.forEach(fn=>fn(s)); return s; };
  async function signIn(email,password){ return apply(await LocalDB.login(email,password)); }
  async function signUp(name,email,password,role="customer"){ return apply(await LocalDB.createUser({name,email,password,role})); }
  function demoLogin(role="customer"){ return apply({id:`demo-${role}`,name:role==="seller"?"Demo Nursery":"Demo Reader",email:role==="seller"?"seller@example.com":"reader@example.com",role}); }
  function logout(){apply(null);}
  function onChange(fn){callbacks.push(fn); return ()=>callbacks=callbacks.filter(x=>x!==fn);}
  function requireAuth(redirect="login.html"){if(!getSession()){location.href=redirect;return false;}return true;}
  function requireAdmin(redirect="index.html"){if(!isAdmin()){location.href=redirect;return false;}return true;}
  function init(){}
  return {init,getSession,isAdmin,signIn,signUp,demoLogin,logout,onChange,requireAuth,requireAdmin};
})();
