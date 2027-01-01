const { createClient } = require("@supabase/supabase-js");
const crypto = require("crypto");
const db = () => createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const reply = (statusCode, body) => ({statusCode,headers:{"content-type":"application/json","cache-control":"no-store"},body:JSON.stringify(body)});
const dist = (a,b) => { const R=6371000,rad=x=>x*Math.PI/180,d1=rad(b.lat-a.lat),d2=rad(b.lon-a.lon),v=Math.sin(d1/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(d2/2)**2; return 2*R*Math.asin(Math.sqrt(v)); };
exports.handler = async event => {
  if(event.httpMethod==="OPTIONS") return reply(200,{ok:true});
  if(!process.env.SUPABASE_URL||!process.env.SUPABASE_SERVICE_ROLE_KEY||!process.env.ADMIN_PIN) return reply(503,{error:"Backend not configured. Add Supabase and Admin PIN environment variables in Netlify."});
  const supabase=db();
  try {
    const {data:row,error}=await supabase.from("game_state").select("data").eq("id","main").single();
    if(error) throw error;
    let s=row.data||{};
    if(event.httpMethod==="GET") return reply(200,{state:s});
    if(event.httpMethod!=="POST") return reply(405,{error:"Method not allowed"});
    const b=JSON.parse(event.body||"{}"); if(b.action==="verify_admin") return b.pin===process.env.ADMIN_PIN?reply(200,{ok:true}):reply(401,{error:"Admin PIN incorrect"}); const admin=["add_player","save_location","delete_location","import_questions","assign_gem","reset_game","fresh_start","full_reset","set_settings"].includes(b.action);
    if(admin && b.pin!==process.env.ADMIN_PIN) return reply(401,{error:"Admin PIN incorrect"});
    if(b.action==="question_correct"){const team=b.team;if(!["MCU","HP"].includes(team))return reply(400,{error:"Invalid team"});s.scores[team]=(s.scores?.[team]||0)+100;
    } else if(b.action==="add_player"){
      const name=String(b.name||"").trim(),team=b.team;
      if(!name||!["MCU","HP"].includes(team)) return reply(400,{error:"Name and team required"});
      s.players=s.players||{MCU:[],HP:[]};s.players[team]=[...(s.players[team]||[]),name];
    } else if(b.action==="save_location"){
      const l=b.location||{};if(!l.name||!Number.isFinite(l.lat)||!Number.isFinite(l.lon))return reply(400,{error:"Valid name and GPS coordinates required"});
      s.locations=s.locations||[];const id=b.id||crypto.randomUUID();const i=s.locations.findIndex(x=>x.id===id);const item={id,name:l.name,lat:l.lat,lon:l.lon};if(i<0)s.locations.push(item);else s.locations[i]=item;
    } else if(b.action==="delete_location"){s.locations=(s.locations||[]).filter(x=>x.id!==b.id);
    } else if(b.action==="import_questions"){
      const qs=b.questions||[];if(!Array.isArray(qs)||qs.some(q=>!["MCU","HP"].includes(q.universe)||!["Easy","Medium","Hard","Extreme"].includes(q.difficulty)||!q.text||q.choices?.length!==4||!Number.isInteger(q.correct)||q.correct<0||q.correct>3))return reply(400,{error:"Invalid question format"});
      if(b.mode==="replace")s.questions={MCU:[],HP:[]};s.questions=s.questions||{MCU:[],HP:[]};for(const q of qs)s.questions[q.universe].push(q);
    } else if(b.action==="assign_gem"){
      if(!b.player||!b.locationId||!b.gem)return reply(400,{error:"Player, location and gem required"});
      s.activeTurn={player:b.player,team:b.team,locationId:b.locationId,gem:b.gem,status:"searching"};s.turns=s.turns||{MCU:0,HP:0};s.turns[b.team]=(s.turns[b.team]||0)+1;
    } else if(b.action==="collect"){
      const t=s.activeTurn,l=(s.locations||[]).find(x=>x.id===t?.locationId),p=b.position;
      if(!t||t.status!=="searching"||!l||!p)return reply(409,{error:"No valid active search"});
      const d=dist({lat:p.lat,lon:p.lon},{lat:l.lat,lon:l.lon}),cfg=s.settings||{radiusMeters:15,maxAccuracyMeters:5,requiredReadings:3};
      if(d>cfg.radiusMeters)return reply(403,{error:"You are outside the registered search area. Move closer to the hiding location and try again.",distance:Math.round(d)});
      const gemName=String(t.gem||"");
      const owner=/Stone/i.test(gemName)?"MCU":/Diary|Ring|Locket|Cup|Diadem|Nagini|Harry Potter/i.test(gemName)?"HP":null;
      const creditedTeam=owner||t.team;
      s.collections=[...(s.collections||[]),{player:t.player,team:creditedTeam,owner:creditedTeam,collectedByTeam:t.team,gem:t.gem,at:new Date().toISOString()}];s.activeTurn={...t,status:"collected"};
    } else if(b.action==="set_settings"){
      s.settings={radiusMeters:Math.max(5,Math.min(30,+b.radiusMeters||15)),maxAccuracyMeters:Math.max(3,Math.min(20,+b.maxAccuracyMeters||5)),requiredReadings:3};
    } else if(b.action==="reset_game"){s.scores={MCU:0,HP:0};s.turns={MCU:0,HP:0};s.collections=[];s.activeTurn=null;
    } else if(b.action==="fresh_start"){s.players={MCU:[],HP:[]};s.scores={MCU:0,HP:0};s.turns={MCU:0,HP:0};s.collections=[];s.activeTurn=null;
    } else if(b.action==="full_reset"){s={players:{MCU:[],HP:[]},locations:[],questions:{MCU:[],HP:[]},scores:{MCU:0,HP:0},turns:{MCU:0,HP:0},collections:[],settings:{radiusMeters:15,maxAccuracyMeters:5,requiredReadings:3}};}
    else return reply(400,{error:"Unknown action"});
    const {error:upErr}=await supabase.from("game_state").upsert({id:"main",data:s,updated_at:new Date().toISOString()});if(upErr)throw upErr;
    return reply(200,{state:s});
  } catch(e){return reply(500,{error:e.message||"Server error"});}
};
