const Api = (() => {
  async function list(table,{page=1,limit=100,search="",sort=""}={}) { let rows=LocalDB.list(table); if(search) { const s=search.toLowerCase(); rows=rows.filter(r=>Object.values(r).some(v=>String(v).toLowerCase().includes(s))); } if(sort){const [key,dir]=sort.split("."); rows.sort((a,b)=>(a[key]>b[key]?1:-1)*(dir==='desc'?-1:1));} const start=(page-1)*limit; return {data:rows.slice(start,start+limit),total:rows.length}; }
  async function getAll(table){ return LocalDB.list(table); }
  async function get(table,id){ const row=LocalDB.get(table,id); if(!row) throw new Error(`${table} record not found`); return row; }
  async function create(table,data){ return LocalDB.upsert(table,{id:data.id||crypto.randomUUID(),...data,created_at:data.created_at||new Date().toISOString()}); }
  async function update(table,id,data){ return LocalDB.upsert(table,{id,...data,updated_at:new Date().toISOString()}); }
  async function remove(table,id){ LocalDB.remove(table,id); return true; }
  async function getSetting(key){ return LocalDB.getSetting(key); }
  async function setSetting(key,value){ LocalDB.setSetting(key,value); return value; }
  return {list,getAll,get,create,update,remove,getSetting,setSetting};
})();
