/* BookHaven local demo database. Data is browser-local and intentionally demo-only. */
const LocalDB = (() => {
  const KEY = "bookhaven_local_db_v2";
  const seed = {
    books: [
      {id:"b001",title:"The Silent Orchard",author:"Elena Marsh",description:"A haunting tale of family secrets buried beneath an old orchard, spanning three generations of love and loss.",price:1244.17,original_price:1659.17,category:"Fiction",cover_image:"assets/book-cover.svg",stock:24,rating:4.6,isbn:"978-1-2345-6789-0",featured:true},
      {id:"b002",title:"Echoes of Tomorrow",author:"Marcus Vale",description:"In a distant future where memories can be traded, one woman risks everything to reclaim her past.",price:1369.50,original_price:1369.50,category:"Sci-Fi",cover_image:"assets/book-cover.svg",stock:18,rating:4.8,isbn:"978-1-2345-6789-1",featured:true},
      {id:"b003",title:"The Dragon's Quill",author:"Isadora Finch",description:"A young scribe discovers she can write dragons into existence — but every story demands a price.",price:1099.75,original_price:1411,category:"Fantasy",cover_image:"assets/book-cover.svg",stock:31,rating:4.7,isbn:"978-1-2345-6789-2",featured:true},
      {id:"b004",title:"Atomic Focus",author:"Dr. Priya Nair",description:"A practical guide to building deep focus habits in a distracted world, backed by behavioral science.",price:995.17,original_price:995.17,category:"Self-Help",cover_image:"assets/book-cover.svg",stock:42,rating:4.4,isbn:"978-1-2345-6789-3",featured:true},
      {id:"b005",title:"The Last Lighthouse Keeper",author:"Elena Marsh",description:"On a remote island, the last lighthouse keeper uncovers a decades-old mystery hidden in the fog.",price:1245,original_price:1245,category:"Mystery",cover_image:"assets/book-cover.svg",stock:15,rating:4.5,isbn:"978-1-2345-6789-4",featured:false},
      {id:"b006",title:"Pride and Promises",author:"Charlotte Weir",description:"A modern retelling of a classic romance, set against the backdrop of a bustling seaside town.",price:1058.25,original_price:1327.17,category:"Romance",cover_image:"assets/book-cover.svg",stock:27,rating:4.3,isbn:"978-1-2345-6789-5",featured:true}
    ], users: [{id:"admin-default",name:"BookHaven Admin",email:"admin@bookhaven.local",password_hash:"00a6432ece38801b4b13b3529f438f9133135e247ddd19bdcd65a19701511446",role:"admin",created_at:"2026-08-19T00:00:00.000Z"}], orders: [], settings: {upi_id:"", payee_name:"BookHaven India"}
  };
  function load(){ try { const value=JSON.parse(localStorage.getItem(KEY)); const db=value ? {...structuredClone(seed),...value} : structuredClone(seed); if(!Array.isArray(db.users)) db.users=[]; if(!db.users.some(u=>u.email==='admin@bookhaven.local')) db.users.unshift(structuredClone(seed.users[0])); return db; } catch { return structuredClone(seed); } }
  function save(value){ localStorage.setItem(KEY,JSON.stringify(value)); return value; }
  async function hash(value){ const data=new TextEncoder().encode(value); const digest=await crypto.subtle.digest("SHA-256",data); return [...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,"0")).join(""); }
  async function createUser({name,email,password,role="customer"}){ const db=load(); email=email.trim().toLowerCase(); if(db.users.some(u=>u.email===email)) throw new Error("An account with this email already exists."); const user={id:crypto.randomUUID(),name,email,password_hash:await hash(password),role,created_at:new Date().toISOString()}; db.users.push(user); save(db); return sanitize(user); }
  function sanitize(user){ const {password_hash,...safe}=user; return safe; }
  async function login(email,password){ const db=load(), user=db.users.find(u=>u.email===email.trim().toLowerCase()); if(!user || user.password_hash!==await hash(password)) throw new Error("Incorrect email or password."); return sanitize(user); }
  function list(table){ return load()[table] || []; }
  function get(table,id){ return list(table).find(row=>String(row.id)===String(id)) || null; }
  function write(table,rows){ const db=load(); db[table]=rows; save(db); }
  function upsert(table,row){ const rows=list(table), i=rows.findIndex(x=>String(x.id)===String(row.id)); if(i>=0) rows[i]={...rows[i],...row}; else rows.push(row); write(table,rows); return row; }
  function remove(table,id){ write(table,list(table).filter(x=>String(x.id)!==String(id))); }
  function getSetting(key){ return load().settings?.[key] || ""; }
  function setSetting(key,value){ const db=load(); db.settings={...(db.settings||{}),[key]:value}; save(db); }
  return {load,save,hash,createUser,login,sanitize,list,get,upsert,remove,getSetting,setSetting};
})();
