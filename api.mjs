export const config = { path: "/api/*" };
import { getStore } from "@netlify/blobs";
import { randomBytes, createHash } from "node:crypto";

const drafts = getStore("webvexa-drafts");
const published = getStore("webvexa-published");
const json = (data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"}});
const hash = s=>createHash("sha256").update(s).digest("hex");
const token = ()=>randomBytes(32).toString("base64url");
const slugify = s=>(s||"invitation").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,45)||"invitation";
const clean = v=>String(v??"").trim();
function validate(d){const title=clean(d.title);if(!title||title.length>90)throw Error("Please enter an invitation title (maximum 90 characters).");const allowed=["Birthday","Wedding","Engagement","Anniversary","Baby shower","Graduation","Party","Housewarming","Business event","Other event"];if(!allowed.includes(d.occasion))throw Error("Choose a valid event type.");for(const k of ["host","message","venue","rsvp"])if(clean(d[k]).length>(k==="message"?500:160))throw Error("One of the fields is too long.");if(d.cover&&(!String(d.cover).startsWith("data:image/")||String(d.cover).length>2_800_000))throw Error("Cover image must be a supported image smaller than 2 MB.");return {occasion:d.occasion,template:["rose","midnight","garden","gold"].includes(d.template)?d.template:"rose",title,host:clean(d.host),message:clean(d.message),date:clean(d.date),time:clean(d.time),venue:clean(d.venue),rsvp:clean(d.rsvp),cover:d.cover||null};}
async function body(event){try{return JSON.parse(event.body||"{}")}catch{return {}}}
export default async (request,context)=>{
  const url=new URL(request.url);const path=url.pathname.replace(/^\/api\/?/,"");const method=request.method;
  try{
    if(method==="POST"&&path==="create"){
      const d=validate(await body(request));const id=randomBytes(12).toString("hex");const secret=token();const now=new Date().toISOString();
      await drafts.setJSON(id,{id,invitation:d,tokenHash:hash(secret),status:"draft",createdAt:now,updatedAt:now});
      await getStore("webvexa-token-index").set(hash(secret),id);
      return json({id,token:secret,editUrl:`${url.origin}/edit.html?token=${encodeURIComponent(secret)}`},201);
    }
    if(method==="POST"&&path==="draft"){
      const b=await body(request);if(!b.token)return json({error:"Private edit token required."},401);
      const key=await findDraftByToken(b.token);if(!key)return json({error:"Draft not found or private link is invalid."},404);
      const record=await drafts.get(key,{type:"json"});if(!record)return json({error:"Draft not found."},404);
      if(record.status==="published")return json({error:"This invitation has been published and is permanently locked.",status:"published"},409);
      if(b.action==="get")return json({invitation:record.invitation,status:record.status});
      if(b.action==="update"){record.invitation=validate({...record.invitation,...(b.invitation||{})});record.updatedAt=new Date().toISOString();await drafts.setJSON(key,record);return json({ok:true});}
      if(b.action==="publish")return await publishRecord(record,key,url.origin);
      return json({error:"Unknown draft action."},400);
    }
    if(method==="POST"&&path==="publish"){
      const b=await body(request);if(!b.id||!b.token)return json({error:"Draft ID and private token are required."},400);
      const record=await drafts.get(b.id,{type:"json"});if(!record||record.tokenHash!==hash(b.token))return json({error:"Draft not found or private token is invalid."},404);
      if(record.status==="published")return json({error:"This invitation is already published and locked."},409);
      return await publishRecord(record,b.id,url.origin);
    }
    if(method==="GET"&&path.startsWith("public/")){
      const slug=path.slice(7);const record=await published.get(slug,{type:"json"});if(!record)return json({error:"Invitation not found."},404);
      return json({invitation:record.invitation});
    }
    return json({error:"Not found."},404);
  }catch(e){return json({error:e.message||"Something went wrong."},400);}
};
async function findDraftByToken(secret){
  // Token-to-draft lookup is stored separately to avoid scanning every draft.
  const index=getStore("webvexa-token-index");return await index.get(hash(secret),{type:"text"});
}
async function publishRecord(record,key,origin){
  if(record.status==="published")return json({error:"This invitation is already published and locked."},409);
  const index=getStore("webvexa-token-index");
  const slugBase=slugify(record.invitation.title);let slug=slugBase;let n=2;
  while(await published.get(slug,{type:"json"})){slug=`${slugBase}-${n++}`;if(n>1000)throw Error("Could not create a unique invitation URL.");}
  const pub={slug,invitation:record.invitation,publishedAt:new Date().toISOString()};
  await published.setJSON(slug,pub);
  record.status="published";record.publishedSlug=slug;record.publishedAt=pub.publishedAt;
  await drafts.setJSON(key,record);
  const publicUrl=`${origin}/p/${slug}`;
  return json({ok:true,slug,publicUrl},201);
}