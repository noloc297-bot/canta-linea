"use strict";
// Conecta los móviles a través de dos servidores públicos de mensajes (MQTT) a la vez: funciona con wifi o datos.
// Imita la parte de PeerJS que usa app.js.
const BROKERS=window.__BROKERS||["wss://broker.hivemq.com:8884/mqtt","wss://broker.emqx.io:8084/mqtt"];
const utf=new TextEncoder(),unutf=new TextDecoder(),rid=()=>Math.random().toString(36).slice(2,12);
const str=s=>{const b=utf.encode(s);return[b.length>>8,b.length&255,...b]};
const pack=(head,body)=>{const l=[];let n=body.length;do{let d=n%128;n=n>>7;if(n)d|=128;l.push(d)}while(n);return new Uint8Array([head,...l,...body])};

class Link{
  constructor(url,topic,onMsg,onUp,onDown){Object.assign(this,{url,topic,onMsg,onUp,onDown,up:false,dead:false});this.dial()}
  dial(){
    if(this.dead)return;
    this.buf=new Uint8Array(0);
    const w=this.ws=new WebSocket(this.url,["mqtt"]);
    w.binaryType="arraybuffer";
    w.onopen=()=>w.send(pack(16,[...str("MQTT"),4,2,0,60,...str("cl"+rid())]));
    w.onmessage=e=>{const a=new Uint8Array(e.data),b=new Uint8Array(this.buf.length+a.length);b.set(this.buf);b.set(a,this.buf.length);this.buf=b;this.read()};
    w.onclose=()=>{clearInterval(this.ping);if(this.up){this.up=false;this.onDown()}if(!this.dead)setTimeout(()=>this.dial(),2500)};
  }
  read(){
    for(;;){
      const b=this.buf;let n=0,m=1,i=1;
      for(;;){if(i>=b.length)return;const d=b[i++];n+=(d&127)*m;m*=128;if(!(d&128))break}
      if(b.length<i+n)return;
      const kind=b[0]>>4,body=b.slice(i,i+n);this.buf=b.slice(i+n);
      if(kind===2){if(body[1]!==0){this.ws.close();return}this.ws.send(pack(130,[0,1,...str(this.topic),0]));this.ping=setInterval(()=>{try{this.ws.send(new Uint8Array([192,0]))}catch{}},25000)}
      else if(kind===9){this.up=true;this.onUp()}
      else if(kind===3){const t=(body[0]<<8)+body[1];try{this.onMsg(JSON.parse(unutf.decode(body.slice(2+t))))}catch(e){console.error(e)}}
    }
  }
  pub(topic,text){if(this.up&&this.ws.readyState===1)try{this.ws.send(pack(48,[...str(topic),...utf.encode(text)]))}catch{}}
  end(){this.dead=true;this.up=false;clearInterval(this.ping);try{this.ws.close()}catch{}}
}

class Bus{
  constructor(){this.h={}}
  on(k,f){(this.h[k]=this.h[k]||[]).push(f);return this}
  emit(k,v){for(const f of this.h[k]||[])f(v)}
}

class Conn extends Bus{
  constructor(put){super();this.put=put;this.open=false;this.n=0;this.last=0}
  send(d){if(this.open)this.put({k:"d",n:++this.n,d})}
  got(m){if(m.n>this.last){this.last=m.n;this.emit("data",m.d)}}
  close(tell=true){if(!this.open)return;if(tell)this.put({k:"x"});this.open=false;this.emit("close")}
}

class Peer extends Bus{
  constructor(id){
    super();
    this.host=typeof id==="string";this.id=this.host?id:rid()+rid();
    this.open=this.disconnected=this.destroyed=false;this.conns=new Map();
    const topic="cantalinea/"+this.id;
    this.links=BROKERS.map(u=>new Link(u,topic,m=>this.got(m),()=>this.up(),()=>this.down()));
    this.wait=setTimeout(()=>{if(!this.open&&!this.destroyed)this.emit("error",{type:"network"})},11000);
  }
  up(){if(this.destroyed)return;const first=!this.open;this.open=true;const was=this.disconnected;this.disconnected=false;if(first||was&&this.host)this.emit("open",this.id)}
  down(){if(this.destroyed||this.links.some(l=>l.up))return;this.disconnected=true;this.emit("disconnected")}
  put(to,m){const s=JSON.stringify(m);for(const l of this.links)l.pub("cantalinea/"+to,s)}
  got(m){
    if(this.destroyed||!m)return;
    if(this.host){
      let c=this.conns.get(m.f);
      if(m.k==="hi"&&typeof m.f==="string"){
        if(!c){c=new Conn(x=>this.put(m.f,x));this.conns.set(m.f,c);c.open=true;c.on("close",()=>this.conns.delete(m.f));this.emit("connection",c)}
        this.put(m.f,{k:"ok"});
      }else if(c&&m.k==="d")c.got(m);else if(c&&m.k==="x")c.close(false);
    }else if(this.c){
      const c=this.c;
      if(m.k==="ok"&&!c.open&&!c.done){c.done=c.open=true;clearInterval(this.knock);clearTimeout(this.miss);c.emit("open")}
      else if(m.k==="d"&&c.open)c.got(m);else if(m.k==="x")c.close(false);
    }
  }
  connect(to){
    const c=this.c=new Conn(x=>this.put(to,{...x,f:this.id})),hi=()=>this.put(to,{k:"hi",f:this.id});
    hi();this.knock=setInterval(hi,1200);
    this.miss=setTimeout(()=>{clearInterval(this.knock);if(!c.open&&!this.destroyed)this.emit("error",{type:"peer-unavailable"})},7000);
    return c;
  }
  reconnect(){}
  destroy(){
    if(this.destroyed)return;
    for(const c of[...this.conns.values(),this.c])if(c?.open){c.put({k:"x"});c.open=false}
    this.destroyed=true;this.open=false;clearTimeout(this.wait);clearInterval(this.knock);clearTimeout(this.miss);
    const L=this.links;setTimeout(()=>L.forEach(l=>l.end()),200);
  }
}
