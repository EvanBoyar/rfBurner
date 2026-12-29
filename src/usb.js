/* ================================================================ serial adapters over WebUSB, for Android
   Chrome on Android often can't list USB adapters as serial ports, but it can talk to the adapter's chip directly.
   This class looks like a Web Serial port to the rest of the app. FTDI per AN232B-05; Silicon Labs per AN571. */
const USBIDS=[{vendorId:0x0403},{vendorId:0x10c4}];
function ftdiBaud(b){const n=Math.round(24e6/b),v=(n>>3)|[0,3,2,4,1,5,6,7][n&7]<<14;return[v&0xffff,v>>>16]}
class UsbPort{
  constructor(dev){this.dev=dev;this.ftdi=dev.vendorId===0x0403}
  getInfo(){return{usbVendorId:this.dev.vendorId,usbProductId:this.dev.productId}}
  ctl(request,value,index=0,data){const t={requestType:'vendor',recipient:this.ftdi?'device':'interface',request,value,index};return data?this.dev.controlTransferOut(t,data):this.dev.controlTransferOut(t)}
  async open(o){
    const d=this.dev;if(!d.opened)await d.open();if(!d.configuration)await d.selectConfiguration(1);
    const f=d.configuration.interfaces[0],alt=f.alternates[0],ep=x=>alt.endpoints.find(e=>e.type==='bulk'&&e.direction===x);
    this.face=f.interfaceNumber;this.in=ep('in');this.out=ep('out');if(!this.in||!this.out)throw new DOMException('This adapter has no serial port','NotSupportedError');
    await d.claimInterface(this.face);this.busy=true;const two=o.stopBits===2;
    if(this.ftdi){
      const many=d.configuration.interfaces.length>1,p=many?this.face+1:0,[v,hi]=ftdiBaud(o.baudRate);
      await this.ctl(0,0,p);await this.ctl(9,2,p);await this.ctl(3,v,many?hi<<8|p:hi);await this.ctl(4,two?0x1008:0x0008,p);await this.ctl(2,0,p);await this.ctl(0,1,p);await this.ctl(0,2,p);this.p=p;
    }else{
      await this.ctl(0,1,this.face);await this.ctl(0x1e,0,this.face,new Uint32Array([o.baudRate]));await this.ctl(3,two?0x0802:0x0800,this.face);await this.ctl(0x12,0x0f,this.face);
    }
    this.on=true;
    this.readable=new ReadableStream({start:c=>{this.c=c;this.loop()},cancel:()=>{this.on=false}});
    this.writable=new WritableStream({write:async b=>{const r=await d.transferOut(this.out.endpointNumber,b);if(r.status!=='ok')throw new DOMException('Write failed','NetworkError')}});
  }
  async loop(){
    const d=this.dev,m=this.in.packetSize;
    try{while(this.on){
      const r=await d.transferIn(this.in.endpointNumber,m*8);if(!this.on)break;
      if(r.status==='stall'){await d.clearHalt('in',this.in.endpointNumber);continue}
      const b=new Uint8Array(r.data.buffer,r.data.byteOffset,r.data.byteLength);
      if(!this.ftdi){if(b.length)this.c.enqueue(b.slice());continue}
      for(let i=0;i<b.length;i+=m){const k=b.slice(i+2,i+m);if(k.length)this.c.enqueue(k)}        // each FTDI packet starts with two status bytes
    }}catch(e){if(this.on){this.on=false;this.readable=null;try{this.c.error(new DOMException('The device has been lost.','NetworkError'))}catch{}}}
  }
  async setSignals(s){const v=(s.dataTerminalReady?1:0)|(s.requestToSend?2:0);if(this.ftdi){await this.ctl(1,0x0100|v&1,this.p);await this.ctl(1,0x0200|v&2,this.p)}else await this.ctl(7,0x0300|v,this.face)}
  async close(){this.on=false;this.readable=this.writable=null;try{await this.dev.releaseInterface(this.face)}catch{}try{await this.dev.close()}catch{}}
}
