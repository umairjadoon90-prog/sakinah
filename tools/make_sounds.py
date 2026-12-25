"""Nature ambience made from filtered noise. No recordings, no music. Loops are cross-faded so they repeat seamlessly."""
import numpy as np, wave
SR=22050; T=26; X=4; N=SR*(T+X); r=np.random.default_rng(786)
t=np.arange(N)/SR
def band(lo,hi,slope=0):
    f=np.fft.rfftfreq(N,1/SR); w=1/(1+(lo/np.maximum(f,1))**4)/(1+(f/hi)**4)*np.maximum(f,20)**(-slope)
    y=np.fft.irfft(np.fft.rfft(r.standard_normal(N))*w,N); return y/np.std(y)
def slow(period): # smooth random 0..1
    k=int((T+X)/period)+4; p=r.random(k); return np.interp(t/period,np.arange(k),p) if period<1 else np.convolve(np.interp(t/period,np.arange(k),p),np.hanning(SR//2)/np.hanning(SR//2).sum(),'same')
def drops(n,f0,f1,d,a):
    y=np.zeros(N)
    for _ in range(n):
        i=r.integers(0,N-SR//4); L=int(SR*d*r.uniform(.5,1.5)); q=np.arange(L)/SR; f=r.uniform(f0,f1)
        y[i:i+L]+=a*r.random()**2*np.sin(2*np.pi*(f*q+f*3*q*q))*np.exp(-q/(d/4))
    return y
def save(n,y,peak=.5):
    L=SR*T; o=y[:L].copy(); k=SR*X; g=np.sin(np.linspace(0,np.pi/2,k)); o[:k]=y[:k]*g+y[L:L+k]*g[::-1]
    o=o-o.mean(); o=np.tanh(o/np.percentile(abs(o),99.5)*.9)*peak
    w=wave.open(f'assets/sound/{n}.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((o*32767).astype('<i2').tobytes());w.close()
save('rain',band(500,6000,.4)*(.7+.3*slow(5))+band(80,400,.5)*.35+drops(1500,900,2600,.03,2.2))
save('river',band(250,1800,.5)*(.6+.4*slow(.6))+drops(2600,350,1100,.07,1.5)+band(60,250)*.25)
wv=(.5+.5*np.sin(2*np.pi*t/8.6667-1.3))**2.2
save('sea',band(60,900,.7)*(.18+wv)+band(900,5000,.4)*np.roll(wv,SR//2)**1.6*.55)
save('wind',band(90,500,.8)*(.3+slow(4))+band(350,700)*slow(3)**2*.5,.42)
