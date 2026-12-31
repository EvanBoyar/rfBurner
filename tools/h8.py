"""Small H8SX interpreter: enough to run the menu handlers in the FTDX1200's MAIN firmware."""
class Stop(Exception): pass
class CPU:
    def __init__(s,rom):
        s.rom=rom;s.ram={};s.r=[0]*8;s.C=s.Z=s.N=s.V=s.H=0;s.hooks={};s.steps=0;s.trace=None
    # memory
    def rb(s,a):
        a&=0xffffff
        if a<0x60000: return s.rom[a] if a<len(s.rom) else 255
        return s.ram.get(a,0)
    def wb(s,a,v):
        a&=0xffffff
        if a<0x60000: return   # flash ignores ordinary writes
        s.ram[a]=v&255
    def rd(s,a,n):
        v=0
        for i in range(n): v=v<<8|s.rb(a+i)
        return v
    def wr(s,a,v,n):
        for i in range(n): s.wb(a+i,v>>8*(n-1-i))
    # registers
    def gb(s,i): return s.r[i&7]>>(0 if i&8 else 8)&255
    def pb(s,i,v):
        k=0 if i&8 else 8;s.r[i&7]=s.r[i&7]&~(255<<k)|(v&255)<<k
    def gw(s,i): return s.r[i&7]>>(16 if i&8 else 0)&0xffff
    def pw(s,i,v):
        k=16 if i&8 else 0;s.r[i&7]=s.r[i&7]&~(0xffff<<k)|(v&0xffff)<<k
    def g(s,i,n): return s.gb(i) if n==1 else s.gw(i) if n==2 else s.r[i&7]
    def p(s,i,v,n):
        if n==1:s.pb(i,v)
        elif n==2:s.pw(i,v)
        else:s.r[i&7]=v&0xffffffff
    def nz(s,v,n,keepv=False):
        s.N=v>>(8*n-1)&1;s.Z=int(v==0)
        if not keepv:s.V=0
    def add(s,a,b,n,c=0,x=False):
        m=(1<<8*n)-1;t=a+b+c;v=t&m;h=(1<<(8*n-4))-1;z=s.Z
        s.C=int(t>m);s.H=int((a&h)+(b&h)+c>h);s.V=(~(a^b)&(a^v))>>(8*n-1)&1;s.N=v>>(8*n-1)&1;s.Z=int(v==0) if not x else int(z and v==0);return v
    def sub(s,a,b,n,c=0,x=False):
        m=(1<<8*n)-1;t=a-b-c;v=t&m;h=(1<<(8*n-4))-1;z=s.Z
        s.C=int(t<0);s.H=int((a&h)-(b&h)-c<0);s.V=((a^b)&(a^v))>>(8*n-1)&1;s.N=v>>(8*n-1)&1;s.Z=int(v==0) if not x else int(z and v==0);return v
    def alu(s,k,a,b,n):    # 0 mov 1 add 2 cmp 3 sub 4 or 5 xor 6 and ; None = no writeback
        if k==1:return s.add(a,b,n)
        if k==2:s.sub(a,b,n);return None
        if k==3:return s.sub(a,b,n)
        v=[b,0,0,0,a|b,a^b,a&b][k];s.nz(v,n);return v
    def ccr(s): return s.H<<5|s.N<<3|s.Z<<2|s.V<<1|s.C
    def setccr(s,v): s.H=v>>5&1;s.N=v>>3&1;s.Z=v>>2&1;s.V=v>>1&1;s.C=v&1
    def cond(s,c):
        C,Z,N,V=s.C,s.Z,s.N,s.V
        r=[1,not(C or Z),not C,not Z,not V,not N,N==V,not(Z or N!=V)][c>>1]
        return bool(r)!=bool(c&1)
    def push(s,v):s.r[7]=s.r[7]-4&0xffffffff;s.wr(s.r[7],v,4)
    def pop(s):v=s.rd(s.r[7],4);s.r[7]+=4;return v
    def bit(s,op,b,v):     # returns new value or None
        k=op&0xff;lo=b&7;inv=b&8
        if k in(0x70,0x60):return v|1<<lo
        if k in(0x71,0x61):return v^1<<lo
        if k in(0x72,0x62):return v&~(1<<lo)
        if k in(0x73,0x63):s.Z=int(not v>>lo&1);return None
        q=(v>>lo&1)^(1 if inv else 0)
        if k==0x74:s.C|=q
        elif k==0x75:s.C^=q
        elif k==0x76:s.C&=q
        elif k==0x77:s.C=q
        elif k==0x67:return v&~(1<<lo)|((s.C^(1 if inv else 0))<<lo)
        else:raise Stop(f'bit {k:x}')
        return None
    def bitmem(s,a,op,x):
        b=s.gb(x>>4) &7 if op in(0x60,0x61,0x62,0x63) else x>>4
        v=s.bit(op,b,s.rb(a))
        if v is not None:s.wb(a,v)
    def shift(s,op,x):
        k=x>>4;i=x&15;n=[1,2,0,4][k&3];cnt=2 if k&4 else 1;alt=k&8
        if not n:raise Stop('shift')
        v=s.g(i,n);top=8*n-1;m=(1<<8*n)-1;s.V=0
        for _ in range(cnt):
            if op==0x10:s.C=v>>top&1;w=v<<1&m;s.V=(v^w)>>top&1 if alt else 0;v=w
            elif op==0x11:s.C=v&1;v=v>>1|(v&1<<top if alt else 0)
            elif op==0x12:c=v>>top&1;v=(v<<1|(c if alt else s.C))&m;s.C=c
            else:c=v&1;v=v>>1|((c if alt else s.C)<<top);s.C=c
        s.p(i,v,n);s.nz(v,n,True)
    def call(s,a,limit=200000,**regs):
        s.r[7]=0xff1f00;s.push(0xdead);s.pc=a;s.steps=0
        while s.pc!=0xdead:
            if s.pc in s.hooks:
                h=s.hooks[s.pc]
                if h(s)!='run':
                    s.pc=s.pop();continue
            s.steps+=1
            if s.steps>limit:raise Stop(f'too long at {s.pc:x}')
            s.step()
    def step(s):
        R=s.rom;pc=s.pc;a,b=R[pc],R[pc+1];hi,lo=b>>4,b&15;pc2=pc+2
        w=lambda o:R[pc+o]<<8|R[pc+o+1]
        l=lambda o:w(o)<<16|w(o+2)
        sx=lambda v:v-0x10000 if v&0x8000 else v
        bad=lambda:Stop(f'op {R[pc:pc+8].hex()} at {pc:x}')
        s.pc=pc2
        if a==0:
            if b:raise bad()
        elif a==1:
            if b==0:return s.longmove(pc,w,l,sx,bad)
            if b==0x73 and R[pc+2]==0x6c and R[pc+3]&0x80:   # mov.b Rs,@ERd+
                x=R[pc+3];e=x>>4&7;v=s.gb(x&15);s.wb(s.r[e],v);s.r[e]+=1;s.nz(v,1);s.pc=pc+4
            elif b==0x7d:          # mov.b #xx,@ERd | @aa:32
                x,v=R[pc+2],R[pc+3]
                if x>>4==0:ad=s.r[x&7];s.pc=pc+4
                elif x==0x48:ad=l(4)&0xffffff;s.pc=pc+8
                else:raise bad()
                s.wb(ad,v);s.nz(v,1)
            else:raise bad()
        elif a==2:s.pb(lo,s.ccr())
        elif a==3:s.setccr(s.gb(lo))
        elif a in(4,5,6,7):s.setccr([s.ccr()|b,s.ccr()^b,s.ccr()&b,b][a-4])
        elif a==8:s.pb(lo,s.add(s.gb(lo),s.gb(hi),1))
        elif a==9:s.pw(lo,s.add(s.gw(lo),s.gw(hi),2))
        elif a==0xa:
            if hi==0:v=s.gb(lo)+1&255;s.V=int(v==0x80);s.pb(lo,v);s.nz(v,1,True)
            elif hi&8:s.p(lo,s.add(s.r[lo&7],s.r[hi&7],4),4)
            else:raise bad()
        elif a in(0xb,0x1b):
            sg=1 if a==0xb else -1;t={0:(4,1,0),5:(2,1,1),7:(4,1,1),8:(4,2,0),9:(4,4,0),0xd:(2,2,1),0xf:(4,2,1)}.get(hi)
            if not t:raise bad()
            n,d,f=t;o=s.g(lo,n);v=o+sg*d&(1<<8*n)-1;s.p(lo,v,n)
            if f:s.V=((o^v)&(v if sg>0 else o))>>(8*n-1)&1;s.nz(v,n,True)
        elif a==0xc:v=s.gb(hi);s.pb(lo,v);s.nz(v,1)
        elif a==0xd:v=s.gw(hi);s.pw(lo,v);s.nz(v,2)
        elif a==0xe:s.pb(lo,s.add(s.gb(lo),s.gb(hi),1,s.C,True))
        elif a==0xf:
            if hi==0:
                v=s.gb(lo);d=0
                if s.H or v&15>9:d=6
                if s.C or v>0x99:d|=0x60;s.C=1
                v=v+d&255;s.pb(lo,v);s.nz(v,1,True)
            elif hi&8:v=s.r[hi&7];s.r[lo&7]=v;s.nz(v,4)
            else:raise bad()
        elif a in(0x10,0x11,0x12,0x13):s.shift(a,b)
        elif a in(0x14,0x15,0x16):s.pb(lo,s.alu(a-0x10,s.gb(lo),s.gb(hi),1))
        elif a==0x17:
            if hi in(0,1,3):n=[1,2,0,4][hi];v=~s.g(lo,n)&(1<<8*n)-1;s.p(lo,v,n);s.nz(v,n)
            elif hi==5:v=s.gw(lo)&255;s.pw(lo,v);s.nz(v,2)
            elif hi==7:v=s.r[lo&7]&0xffff;s.r[lo&7]=v;s.nz(v,4)
            elif hi in(8,9,0xb):n=[1,2,0,4][hi&3];s.p(lo,s.sub(0,s.g(lo,n),n),n)
            elif hi==0xd:v=s.gw(lo)&255;v|=0xff00 if v&128 else 0;s.pw(lo,v);s.nz(v,2)
            elif hi==0xf:v=s.r[lo&7]&0xffff;v|=0xffff0000 if v&0x8000 else 0;s.r[lo&7]=v;s.nz(v,4)
            else:raise bad()
        elif a==0x18:s.pb(lo,s.sub(s.gb(lo),s.gb(hi),1))
        elif a==0x19:s.pw(lo,s.sub(s.gw(lo),s.gw(hi),2))
        elif a==0x1a:
            if hi==0:v=s.gb(lo)-1&255;s.V=int(v==0x7f);s.pb(lo,v);s.nz(v,1,True)
            elif hi&8:s.r[lo&7]=s.sub(s.r[lo&7],s.r[hi&7],4)
            else:raise bad()
        elif a==0x1c:s.sub(s.gb(lo),s.gb(hi),1)
        elif a==0x1d:s.sub(s.gw(lo),s.gw(hi),2)
        elif a==0x1e:s.pb(lo,s.sub(s.gb(lo),s.gb(hi),1,s.C,True))
        elif a==0x1f and hi&8:s.sub(s.r[lo&7],s.r[hi&7],4)
        elif a>>4==2:v=s.rb(0xffff00|b);s.pb(a&15,v);s.nz(v,1)
        elif a>>4==3:v=s.gb(a&15);s.wb(0xffff00|b,v);s.nz(v,1)
        elif a>>4==4:
            if s.cond(a&15):s.pc=pc2+(b-256 if b&128 else b)
        elif a==0x50:s.pw(lo,(s.gw(lo)&255)*s.gb(hi))
        elif a==0x51:
            d=s.gb(hi);x=s.gw(lo)
            if not d:raise Stop('div0')
            s.pw(lo,(x%d)<<8|(x//d&255));s.Z=0
        elif a==0x52:s.r[lo&7]=(s.r[lo&7]&0xffff)*s.gw(hi)
        elif a==0x53:
            d=s.gw(hi);x=s.r[lo&7]
            if not d:raise Stop('div0')
            s.r[lo&7]=(x%d)<<16|(x//d&0xffff);s.Z=0
        elif a==0x54 and b==0x70:s.pc=s.pop()
        elif a==0x55:s.push(pc2);s.pc=pc2+(b-256 if b&128 else b)
        elif a==0x58 and lo==0:
            s.pc=pc+4
            if s.cond(hi):s.pc+=sx(w(2))
        elif a==0x59 and lo==0:s.pc=s.r[hi&7]&0xffffff
        elif a==0x5a:s.pc=l(0)&0xffffff
        elif a==0x5c:s.push(pc+4);s.pc=pc+4+sx(w(2))
        elif a==0x5d:s.push(pc2);s.pc=s.r[hi&7]&0xffffff
        elif a==0x5e:s.push(pc+4);s.pc=l(0)&0xffffff
        elif a in(0x60,0x61,0x62,0x63):
            v=s.bit(a,s.gb(hi)&7,s.gb(lo));v is not None and s.pb(lo,v)
        elif a in(0x64,0x65,0x66):s.pw(lo,s.alu(a-0x60,s.gw(lo),s.gw(hi),2))
        elif a==0x67 or 0x70<=a<=0x77:
            v=s.bit(a,hi,s.gb(lo));v is not None and s.pb(lo,v)
        elif a in(0x68,0x69,0x6c,0x6d,0x6e,0x6f):
            n=1 if a in(0x68,0x6c,0x6e) else 2;e=hi&7
            if a>=0x6e:ad=s.r[e]+sx(w(2));s.pc=pc+4
            else:ad=s.r[e]
            if hi&8:
                v=s.g(lo,n)
                if a in(0x6c,0x6d):s.r[e]=s.r[e]-n&0xffffffff;ad=s.r[e]
                s.wr(ad,v,n)
            else:
                v=s.rd(ad,n)
                if a in(0x6c,0x6d):s.r[e]+=n
                s.p(lo,v,n)
            s.nz(v,n)
        elif a in(0x6a,0x6b):
            n=1 if a==0x6a else 2;long=hi&2;ad=l(2)&0xffffff if long else sx(w(2))&0xffffff;e=6 if long else 4;s.pc=pc+e
            if hi&1:
                op,x=R[pc+e],R[pc+e+1];s.pc+=2
                if a==0x6a and op in(0xa0,0x80,0xc0,0xd0,0xe0) and lo==8:   # op.b #xx,@aa
                    k={0xa0:2,0x80:1,0xc0:4,0xd0:5,0xe0:6}[op];v=s.alu(k,s.rb(ad),x,1);v is not None and s.wb(ad,v)
                elif a==0x6a and 0x60<=op<=0x77:s.bitmem(ad,op,x)
                else:raise bad()
            elif hi&8:v=s.g(lo,n);s.wr(ad,v,n);s.nz(v,n)
            else:v=s.rd(ad,n);s.p(lo,v,n);s.nz(v,n)
        elif a==0x78 and lo==0:
            e=hi&7;op,x=R[pc+2],R[pc+3];ad=s.r[e]+l(4)&0xffffff;n=1 if op==0x6a else 2;s.pc=pc+8
            if x>>4==2:v=s.rd(ad,n);s.p(x&15,v,n)
            elif x>>4==0xa:v=s.g(x&15,n);s.wr(ad,v,n)
            else:raise bad()
            s.nz(v,n)
        elif a==0x79 and b==0x74 and w(4)==0x4800:v=w(2);s.wr(l(6)&0xffffff,v,2);s.nz(v,2);s.pc=pc+10
        elif a==0x79 and hi<=6:
            s.pc=pc+4;v=s.alu(hi,s.gw(lo),w(2),2);v is not None and s.pw(lo,v)
        elif a==0x7a and hi<=6 and lo<8:
            s.pc=pc+6;v=s.alu(hi,s.r[lo],l(2),4);v is not None and s.p(lo,v,4)
        elif a in(0x7c,0x7d):s.pc=pc+4;s.bitmem(s.r[hi&7],R[pc+2],R[pc+3])
        elif a in(0x7e,0x7f):s.pc=pc+4;s.bitmem(0xffff00|b,R[pc+2],R[pc+3])
        elif a>=0x80:
            k=a>>4;i=a&15;x=s.gb(i)
            if k==8:s.pb(i,s.add(x,b,1))
            elif k==9:s.pb(i,s.add(x,b,1,s.C,True))
            elif k==0xa:s.sub(x,b,1)
            elif k==0xb:s.pb(i,s.sub(x,b,1,s.C,True))
            else:s.pb(i,s.alu({0xc:4,0xd:5,0xe:6,0xf:0}[k],x,b,1))
        else:raise bad()
    def longmove(s,pc,w,l,sx,bad):
        a,b=s.rom[pc+2],s.rom[pc+3];hi,lo=b>>4,b&15;e=hi&7
        if a==0x69:ad=s.r[e];s.pc=pc+4
        elif a==0x6d:ad=s.r[e];s.pc=pc+4
        elif a==0x6f:ad=s.r[e]+sx(w(4));s.pc=pc+6
        elif a==0x6b:ad=l(4) if hi&2 else sx(w(4));s.pc=pc+(8 if hi&2 else 6)
        elif a==0x78:
            b=s.rom[pc+5];ad=s.r[e]+l(6);hi=b>>4;lo=b&15;s.pc=pc+10
        else:raise bad()
        if hi&8:
            v=s.r[lo&7]
            if a==0x6d:s.r[e]=s.r[e]-4&0xffffffff;ad=s.r[e]
            s.wr(ad,v,4)
        else:
            v=s.rd(ad,4)
            if a==0x6d:s.r[e]+=4
            s.r[lo&7]=v
        s.nz(v,4)
