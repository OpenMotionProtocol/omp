export class OpenMotion extends EventTarget {
 on(name,fn){const handler=e=>fn(e.detail);this.addEventListener(name,handler);return()=>this.removeEventListener(name,handler);}
 emit(name,detail){this.dispatchEvent(new CustomEvent(name,{detail}));}
 async connect({url}){this.disconnect();this.session=null;this.seq=0;this.source=crypto.randomUUID();this.last=0;this.lastPong=performance.now();this.stale=true;this.socket=new WebSocket(url,'omp.v0.1');const ws=this.socket;
 return new Promise((resolve,reject)=>{const deadline=setTimeout(()=>{reject(Error('Handshake timeout'));ws.close();},5000);
 ws.onopen=()=>this.send('hello',{supported_versions:['0.1'],client_name:'OMP SDK'});
 ws.onmessage=e=>{if(this.socket!==ws)return;let m;try{m=JSON.parse(e.data);}catch{return;}if(m?.omp!=='0.1'||typeof m.type!=='string'||!Number.isSafeInteger(m.seq)||!Number.isSafeInteger(m.t_ms)||!m.payload||typeof m.payload!=='object')return;
 if(m.type==='capabilities'&&!this.session&&typeof m.session==='string'){this.session=m.session;this.seq=0;this.lastPong=performance.now();clearTimeout(deadline);this.emit('capabilities',m.payload);resolve(m.payload);}else if(m.session!==this.session)return;
 if(m.type==='telemetry'){const x=m.payload.metrics;if(!Number.isFinite(x?.cadence_rpm)||x.cadence_rpm<0||typeof x.active!=='boolean')return;this.last=performance.now();this.stale=false;}
 if(m.type==='pong'){this.lastPong=performance.now();this.emit('latency',this.lastPong-m.payload.client_send_ms);}
 this.emit('packet',m);if(m.type!=='capabilities')this.emit(m.type,m.payload);if(m.type==='event')this.emit(m.payload.name,m.payload.data);};
 ws.onerror=()=>{clearTimeout(deadline);reject(Error('WebSocket error'));};ws.onclose=()=>{clearTimeout(deadline);reject(Error('Connection closed'));if(this.socket===ws){clearInterval(this.timer);this.emit('disconnected');}};
 this.timer=setInterval(()=>{if(this.socket!==ws||!this.session)return;const t=performance.now();if(!this.stale&&t-this.last>500){this.stale=true;this.emit('stale');}if(t-this.lastPong>6000){ws.close();return;}if(!this.lastPing||t-this.lastPing>=2000){this.lastPing=t;this.send('ping',{request_id:crypto.randomUUID(),client_send_ms:Math.floor(t)});}},100);});}
 send(type,payload){if(this.socket?.readyState===WebSocket.OPEN)this.socket.send(JSON.stringify({omp:'0.1',type,source:this.source,session:this.session,seq:this.seq++,t_ms:Math.floor(performance.now()),payload}));}
 configure(settings){const request_id=crypto.randomUUID();this.send('configure',{request_id,settings});return request_id;}
 disconnect(){clearInterval(this.timer);this.socket?.close();this.socket=null;this.session=null;this.lastPing=0;}
}
