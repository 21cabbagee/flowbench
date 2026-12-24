'use client'
import {useState} from 'react'
const examples=['Our checkout is down. Can you help urgently?','Please send a quote for 40 seats.','How can I invite a teammate?']
const destinations=['Slack','Email','Database']
export default function Home(){
const [input,setInput]=useState(examples[0]),[prompt,setPrompt]=useState('Route to the right team and acknowledge the request.'),[targets,setTargets]=useState(['Slack','Database']),[runs,setRuns]=useState<string[]>([]),[busy,setBusy]=useState(false),[api,setApi]=useState('')
async function run(){
setBusy(true)
try{
let result=''
if(api){
const response=await fetch(api.replace(/\/$/,'')+'/run',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({input,prompt,targets})})
if(!response.ok)throw Error()
result=(await response.json()).output
}else{
const urgent=/down|urgent|outage/i.test(input),sales=/quote|pricing|seats/i.test(input)
result=(urgent?'P1 · Engineering':sales?'P2 · Sales':'P3 · Support')+'\n'+prompt.replaceAll('{{input}}',()=>input)+'\n'+(urgent?'We’re investigating the incident.':sales?'We’ll follow up with a quote.':'Thanks for reaching out. We’ll help you get started.')
}
setRuns(old=>[(api?'API preview':'Simulation')+' · '+new Date().toLocaleTimeString()+'\n'+input+'\n\n'+result+'\n\n'+targets.map(t=>t==='Slack'?'#team-inbox · post preview':t==='Email'?'Email · draft reply':'Database · insert preview').join('\n'),...old])
}catch{setRuns(old=>['API unavailable. Check the endpoint and allowed origin.',...old])}finally{setBusy(false)}
}
return <main><header><b>▰ Flowbench</b><span>● &nbsp; Sandbox · dry run</span></header>
<h1>Customer inbox</h1><p>Build a routing workflow and preview each delivery. No messages leave the sandbox unless you connect an API to process your input.</p>
<div className="grid"><section>
<h2>01 &nbsp; Incoming request</h2>
<div>{['Incident','Sales lead','Onboarding'].map((x,i)=><button key={x} onClick={()=>setInput(examples[i])}>{x}</button>)}</div>
<textarea aria-label="Customer message" value={input} onChange={e=>setInput(e.target.value)}/>
<h2>02 &nbsp; Agent</h2>
<label>{api?'Instructions':'Template · use {{input}} to include the request'}<textarea value={prompt} onChange={e=>setPrompt(e.target.value)}/></label>
<details><summary>Connect a FastAPI agent</summary><input type="url" placeholder="http://localhost:8000" value={api} onChange={e=>setApi(e.target.value)}/><p>Only use a trusted server. The request and instructions will be sent to its /run endpoint.</p></details>
<h2>03 &nbsp; Destinations</h2>
{destinations.map(t=><button aria-pressed={targets.includes(t)} key={t} onClick={()=>setTargets(targets.includes(t)?targets.filter(x=>x!==t):[...targets,t])}>{targets.includes(t)?'✓ ':'+ '}{t}</button>)}
<button className="run" onClick={run} disabled={busy||!targets.length||!input.trim()}>{busy?'Running…':'▶  Run workflow'}</button>
</section><aside><div className="bar">Execution log · {runs.length}<button onClick={()=>setRuns([])}>Clear</button></div>
{!runs.length&&<div className="empty"><strong>↳</strong><h3>Ready for a test run</h3>Choose a request and run the workflow.</div>}
{runs.map((log,i)=><pre key={runs.length-i}>{log}</pre>)}
</aside></div></main>}
