import express from "express";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import {spawn} from "node:child_process";

const app=express();app.use(express.json({limit:"1mb"}));
const TOKEN=process.env.RUNNER_TOKEN;if(!TOKEN){console.error("RUNNER_TOKEN is required");process.exit(1)}
const MAX_FILES=100,MAX_FILE=150000,MAX_RUN_MS=90000;
const safePath=p=>typeof p==="string"&&p.length<240&&!p.startsWith("/")&&!p.split(/[\\/]/).includes("..")&&!p.includes("\\0");
app.get("/health",(req,res)=>res.json({ok:true,runner:"CodeForge sandbox"}));
app.post("/run",async(req,res)=>{
 if(req.headers.authorization!== "Bearer "+TOKEN)return res.status(401).json({error:"Unauthorized"});
 const {files=[],command=""}=req.body||{};
 if(!Array.isArray(files)||files.length>MAX_FILES||typeof command!=="string"||command.length>300)return res.status(400).json({error:"Invalid payload"});
 if(files.some(f=>!safePath(f.path)||typeof f.content!=="string"||f.content.length>MAX_FILE))return res.status(400).json({error:"Invalid file payload"});
 if(!command.trim())return res.status(400).json({error:"Command required"});
 const id=crypto.randomUUID(),dir=path.join(os.tmpdir(),"cf-"+id);let result;
 try{
  await fs.mkdir(dir,{recursive:true});
  for(const f of files){const dest=path.join(dir,f.path);await fs.mkdir(path.dirname(dest),{recursive:true});await fs.writeFile(dest,f.content,{mode:0o600})}
  result=await new Promise(resolve=>{
   let output="",timed=false;const child=spawn("docker",["run","--rm","--network","none","--memory","768m","--cpus","1","--pids-limit","128","--cap-drop","ALL","--security-opt","no-new-privileges","--user","1000:1000","--read-only","--tmpfs","/tmp:rw,noexec,nosuid,size=64m","-v",dir+":/workspace","-w","/workspace","node:22-bookworm","bash","-lc",command],{stdio:["ignore","pipe","pipe"]});
   const timer=setTimeout(()=>{timed=true;child.kill("SIGTERM");setTimeout(()=>child.kill("SIGKILL"),1500)},MAX_RUN_MS);
   child.stdout.on("data",d=>{if(output.length<60000)output+=d.toString()});child.stderr.on("data",d=>{if(output.length<60000)output+=d.toString()});
   child.on("error",e=>{clearTimeout(timer);resolve({exitCode:127,output:e.message,timeout:false})});
   child.on("close",code=>{clearTimeout(timer);resolve({exitCode:code??-1,output,timeout:timed})});
  });
  res.json(result);
 }catch(e){res.status(500).json({error:e.message})}
 finally{await fs.rm(dir,{recursive:true,force:true}).catch(()=>{})}
});
app.listen(process.env.PORT||8788,"0.0.0.0",()=>console.log("CodeForge runner listening"));
