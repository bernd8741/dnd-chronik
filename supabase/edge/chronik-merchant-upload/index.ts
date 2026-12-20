// Merchant portrait upload – DM-code required, no user accounts.
const allowedOrigin="https://bernd8741.github.io";
function cors(req:Request){const origin=req.headers.get("origin")||"";return {
"Access-Control-Allow-Origin":origin===allowedOrigin?origin:allowedOrigin,
"Access-Control-Allow-Headers":"apikey,authorization,content-type,x-chronik-dm",
"Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"};}
function json(data:unknown,code:number,req:Request){return new Response(JSON.stringify(data),{status:code,headers:{"Content-Type":"application/json",...cors(req)}});}
Deno.serve(async(req:Request)=>{
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers:cors(req)});
 if(req.method!=="POST")return json({message:"Nur POST möglich"},405,req);
 if(req.headers.get("origin")&&req.headers.get("origin")!==allowedOrigin)return json({message:"Unbekannte Herkunft"},403,req);
 const secret=req.headers.get("x-chronik-dm")||"";
 if(secret.length<32||secret.length>128)return json({message:"DM-Zugang fehlt"},401,req);
 const url=Deno.env.get("SUPABASE_URL"),service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 if(!url||!service)return json({message:"Server nicht konfiguriert"},503,req);
 try{
  const permission=await fetch(url+"/rest/v1/rpc/chronik_get_admin_market",{
   method:"POST",headers:{"apikey":service,"Authorization":"Bearer "+service,"Content-Type":"application/json"},
   body:JSON.stringify({p_dm_key:secret})});
  if(!permission.ok)return json({message:"DM-Code ungültig"},403,req);
  const form=await req.formData();
  const file=form.get("image");
  if(!(file instanceof File))return json({message:"Bilddatei fehlt"},400,req);
  if(!["image/png","image/jpeg","image/webp"].includes(file.type))return json({message:"Nur PNG, JPG oder WebP erlaubt"},415,req);
  if(file.size===0||file.size>4194304)return json({message:"Bild muss zwischen 1 Byte und 4 MB groß sein"},413,req);
  // Never reuse client file names – use a random identifier.
  const ext=file.type==="image/jpeg"?"jpg":file.type==="image/png"?"png":"webp";
  const name=crypto.randomUUID()+"."+ext;
  const bytes=await file.arrayBuffer();
  const upload=await fetch(url+"/storage/v1/object/chronik-merchant-portraits/"+name,{
   method:"POST",headers:{"apikey":service,"Authorization":"Bearer "+service,
    "Content-Type":file.type,"x-upsert":"false"},
   body:bytes});
  if(!upload.ok)return json({message:"Bildspeicherung fehlgeschlagen"},502,req);
  return json({url:url+"/storage/v1/object/public/chronik-merchant-portraits/"+name},200,req);
 }catch(e){return json({message:"Bild-Upload zurzeit nicht verfügbar"},500,req);}
});