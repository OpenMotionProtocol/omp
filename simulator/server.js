import http from 'node:http';
import {createHash,randomUUID} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {performance} from 'node:perf_hooks';
import {valid,metrics} from './protocol.js';
const root=new URL('../',import.meta.url), port=Number(process.env.PORT||8080);
let rpm=82,direction='forward';
const routes={'/':'examples/motion-lab/index.html','/lab.js':'examples/motion-lab/lab.js','/omp.js':'sdk/javascript/omp.js','/style.css':'examples/motion-lab/style.css'};
const server=http.createServer(async(req,res)=>{
 if(req.method==='POST'&&req.url==='/simulation'){
  if(req.headers.origin!==`http://${req.headers.host}`){res.writeHead(403).end();return;}
  let body='';for await(const chunk of req){body+=chunk;if(body.length>1024){res.writeHead(413).end();return;}}
  try{const v=JSON.parse(body);if(!Number.isFinite(v.rpm)||v.rpm<0||v.rpm>180||!['forward','reverse'].includes(v.direction))throw Error();rpm=v.rpm;direction=v.direction;res.writeHead(204).end();}catch{res.writeHead(400).end();}return;
 }
 const file=routes[req.url];if(!file||req.method!=='GET'){res.writeHead(404).end();return;}
 try{res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'text/html; charset=utf-8');res.end(await readFile(new URL(file,root)));}catch{res.writeHead(500).end();}
});
function frame(data,opcode=1){const b=Buffer.from(data);return Buffer.concat([b.length<126?Buffer.from([128|opcode,b.length]):Buffer.from([128|opcode,126,b.length>>8,b.length&255]),b]);}
server.on('upgrade',(req,socket,head)=>{
 const key=req.headers['sec-websocket-key'];if(req.url!=='/omp'||req.headers.origin!==`http://${req.headers.host}`||!key||req.headers['sec-websocket-version']!=='13'||!req.headers['sec-websocket-protocol']?.split(/,\s*/).includes('omp.v0.1')){socket.end('HTTP/1.1 400 Bad Request\r\n\r\n');return;}
 socket.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+createHash('sha1').update(key+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')+'\r\nSec-WebSocket-Protocol: omp.v0.1\r\n\r\n');
 let session=null,seq=0,buf=Buffer.alloc(0),rate=10,rot=0,last=performance.now(),lastSend=0,lastStatus=0,previous=false,prevDir='stationary';
 const now=()=>Math.floor(performance.now());
 const send=(type,payload)=>{if(!socket.destroyed){if(socket.writableLength>65536){socket.destroy();return;}socket.write(frame(JSON.stringify({omp:'0.1',type,source:'virtual-001',session,seq:seq++,t_ms:now(),payload})));}};
 const error=(code,message,request_id)=>send('error',{code,message,request_id,recoverable:true});
 function handle(m){if(!valid(m)){error('INVALID_MESSAGE','Invalid envelope');return;}const p=m.payload;
 if(!session){if(m.type!=='hello'||m.session!==null||!p.supported_versions?.includes('0.1')){error('UNSUPPORTED_VERSION','Expected compatible hello');socket.end(frame('',8));return;}session=randomUUID();seq=0;last=performance.now();send('capabilities',{device_id:'virtual-001',device_name:'OMP Virtual Sensor',profiles:['cycling'],metrics:['cadence_rpm','active','direction','revolutions','angular_velocity_dps'],transports:['websocket'],telemetry_rates_hz:[1,5,10,20],battery_supported:false,simulated:true});return;}
 if(m.session!==session){error('INVALID_MESSAGE','Session mismatch');return;}
 if(m.type==='ping'){const t=now();send('pong',{request_id:p.request_id,client_send_ms:p.client_send_ms,producer_receive_ms:t,producer_send_ms:now()});}
 if(m.type==='configure'){const s=p.settings;if(!s||Object.keys(s).some(k=>!['profile','telemetry_rate_hz','raw_stream_enabled'].includes(k))||(s.profile!==undefined&&s.profile!=='cycling')||(s.raw_stream_enabled!==undefined&&s.raw_stream_enabled!==false)||(s.telemetry_rate_hz!==undefined&&![1,5,10,20].includes(s.telemetry_rate_hz))){error('UNSUPPORTED_SETTING','Unsupported configuration',p.request_id);return;}rate=s.telemetry_rate_hz??rate;send('ack',{request_id:p.request_id,result:'accepted',applied:{profile:'cycling',telemetry_rate_hz:rate,raw_stream_enabled:false}});}}
 function receive(chunk){buf=Buffer.concat([buf,chunk]);while(buf.length>=2){let len=buf[1]&127,offset=2;const op=buf[0]&15;if(!(buf[0]&128)||!(buf[1]&128)||len===127){socket.destroy();return;}if(len===126){if(buf.length<4)return;len=buf.readUInt16BE(2);offset=4;}if(len>4096){socket.destroy();return;}if(buf.length<offset+4+len)return;const mask=buf.subarray(offset,offset+4),b=Buffer.from(buf.subarray(offset+4,offset+4+len));buf=buf.subarray(offset+4+len);for(let i=0;i<b.length;i++)b[i]^=mask[i%4];if(op===8){socket.end(frame('',8));return;}if(op===9){socket.write(frame(b,10));continue;}if(op!==1){socket.destroy();return;}try{handle(JSON.parse(b.toString('utf8')));}catch{error('INVALID_MESSAGE','Invalid JSON or payload');}}}
 socket.on('data',receive);if(head.length)receive(head);
 const timer=setInterval(()=>{if(!session)return;const t=performance.now();rot+=rpm*(t-last)/60000;last=t;const m=metrics(rpm,direction,Math.floor(rot));if(m.active!==previous){send('event',{profile:'cycling',name:m.active?'motion_started':'motion_stopped',data:{cadence_rpm:rpm}});previous=m.active;}if(m.direction!==prevDir){send('event',{profile:'cycling',name:'direction_changed',data:{direction:m.direction}});prevDir=m.direction;}if(t-lastSend>=1000/rate-5){send('telemetry',{profile:'cycling',metrics:m});lastSend=t;}if(t-lastStatus>=1000){send('status',{state:m.active?'active':'idle',uptime_ms:now()});lastStatus=t;}},10);
 socket.on('close',()=>clearInterval(timer));socket.on('error',()=>socket.destroy());
});
server.listen(port,'127.0.0.1',()=>console.log(`OMP Motion Lab: http://localhost:${port}`));
