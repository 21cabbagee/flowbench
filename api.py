import os, sqlite3, smtplib, secrets
from email.message import EmailMessage
from typing import Literal
import httpx
from fastapi import FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app=FastAPI()
app.add_middleware(CORSMiddleware,allow_origins=[os.getenv('UI_ORIGIN','http://localhost:3000')],
                   allow_methods=['POST'],allow_headers=['Content-Type'])

class Workflow(BaseModel):
    input:str=Field(min_length=1,max_length=5000)
    prompt:str=Field(max_length=2000)
    targets:list[Literal['Slack','Email','Database']]=Field(min_length=1,max_length=3)

@app.post('/run')
def preview(job:Workflow):
    if url:=os.getenv('AGENT_URL'):
        response=httpx.post(url,json=job.model_dump(),timeout=30)
        response.raise_for_status()
        return {'output':str(response.json()['output'])}
    text=job.input.lower()
    team='Engineering' if any(x in text for x in ('down','urgent','outage')) else (
        'Sales' if any(x in text for x in ('quote','pricing','seats')) else 'Support')
    return {'output':team+' | '+job.prompt.replace('{{input}}',job.input)}

class Delivery(BaseModel):
    output:str=Field(min_length=1,max_length=3000)
    target:Literal['Slack','Email','Database']

@app.post('/deliver')
def deliver(item:Delivery,authorization:str=Header(default='')):
    token=os.getenv('DELIVERY_TOKEN')
    if not token or not secrets.compare_digest(authorization.encode(),('Bearer '+token).encode()):
        raise HTTPException(403)
    if item.target=='Database':
        with sqlite3.connect(os.getenv('DB_PATH','events.db')) as db:
            db.execute('create table if not exists workflow_events(body text, created_at text default current_timestamp)')
            db.execute('insert into workflow_events(body) values (?)',(item.output,))
    elif item.target=='Slack':
        httpx.post(os.environ['SLACK_WEBHOOK'],json={'text':item.output}).raise_for_status()
    else:
        msg=EmailMessage()
        msg['From']=os.environ['SMTP_USER']
        msg['To']=os.environ['EMAIL_TO']
        msg['Subject']='Workflow update'
        msg.set_content(item.output)
        with smtplib.SMTP_SSL(os.environ['SMTP_HOST'],465,timeout=15) as smtp:
            smtp.login(os.environ['SMTP_USER'],os.environ['SMTP_PASSWORD'])
            smtp.send_message(msg)
    return {'delivered':item.target}
