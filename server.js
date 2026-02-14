const express=require('express'),fs=require('fs'),path=require('path');
const app=express(),PORT=process.env.PORT||3000,DB=path.join(__dirname,'capsules.json');
const read=()=>{try{return JSON.parse(fs.readFileSync(DB,'utf8')||'[]')}catch{return[]}},write=d=>fs.writeFileSync(DB,JSON.stringify(d,null,2));
const key=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;

app.use(express.json());
app.use(express.static('public'));

app.post('/api/capsules',(req,res)=>{
  const {message,date,time}=req.body;
  const at=new Date(`${date}T${time}:00`);
  if(!message||!date||!time||isNaN(at)) return res.status(400).json({error:'Message, date, time required'});
  const all=read(),id=Date.now().toString(36);
  all.push({id,message,at:at.toISOString()});
  write(all);
  res.status(201).json({id,unlockAt:at.toISOString()});
});

app.get('/api/capsules',(req,res)=>res.json(read()));

app.get('/api/capsules/:id/open',(req,res)=>{
  const c=read().find(x=>x.id===req.params.id);
  if(!c) return res.status(404).json({error:'Capsule not found'});
  const now=new Date(),at=new Date(c.at);
  if(key(now)!==key(at)) return res.status(403).json({error:'Error: open only at exact date/time',scheduledFor:c.at,current:now.toISOString()});
  res.json({message:c.message});
});

app.listen(PORT,()=>console.log(`http://localhost:${PORT}`));
