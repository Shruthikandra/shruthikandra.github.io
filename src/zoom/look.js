// What every surface looks like: the Earth, windows, streets, cells and the sky behind them.
export const look = {
  uni: 'uniform float deep,dawn,grow;uniform sampler2D skin,grain;float cloud(vec2 p){return textureLod(grain,p/32.,0.).r;}',
  shadow: 1280,
  env: `vec3 c=mix(vec3(.05,.05,.16),vec3(.22,.24,.55),r.y*.5+.5);c+=vec3(1.,.8,.6)*smoothstep(.72,.95,dot(r,normalize(vec3(-.5,.7,.5))))*1.6;c+=vec3(.35,.45,1.)*smoothstep(.6,.95,dot(r,normalize(vec3(.8,.1,-.2))))*1.2;return c;`,
  surf: `vec3 E=normalize(cam-wp);float rim=pow(1.-abs(dot(n,E)),3.);
 if(k==1){vec2 st=vec2(uv.x+.5,1.-uv.y),q=vec2(uv.x*360.-360.*step(.5,uv.x),uv.y*180.);
   vec2 w=vec2(cloud(q*.33),cloud(q*.33+31.))-.47;w+=.45*(vec2(cloud(q*1.3+7.),cloud(q*1.3+19.))-.47);vec4 t=textureLod(skin,st+w*vec2(.0042,.0075),1.2);
   float m=t.r+(noise(q*3.1)-.5)*.16,land=smoothstep(.46,.54,m),shore=smoothstep(.12,.5,m)*(1.-land),hill=cloud(q*.21+3.),fine=cloud(q*.9+11.),lat=abs(q.y-90.+(hill-.47)*16.);
   vec3 S=normalize(mix(vec3(-.8,-.42,-.3),vec3(-.75,.62,.3),dawn));float sun=dot(n,S),day=smoothstep(-.1,.16,sun),dusk=smoothstep(-.2,.02,sun)*smoothstep(.34,.04,sun);
   // the colour of the ground: forest near the equator, desert either side, then green, then snow
   vec3 dirt=mix(vec3(.045,.13,.05),vec3(.5,.33,.16),smoothstep(9.,17.,lat)*smoothstep(39.,31.,lat));dirt=mix(dirt,vec3(.1,.17,.07),smoothstep(31.,41.,lat));dirt=mix(dirt,vec3(.62,.68,.74),smoothstep(62.,72.,lat));dirt*=.62+.76*fine;
   vec3 sea=mix(vec3(.006,.035,.11),vec3(.02,.17,.25),shore*.8),ground=mix(sea,dirt,land);
   float cl=smoothstep(.5,.74,cloud(q*vec2(.055,.11)+vec2(time*.012,0.)+cloud(q*.09)*1.6))*smoothstep(74.,56.,abs(q.y-90.))*smoothstep(178.,160.,abs(q.x));
   vec3 beam=mix(vec3(1.5,.62,.26),vec3(1.5,1.42,1.3),smoothstep(.0,.38,sun))*(.16+.95*max(sun,0.))*day;
   float glint=pow(max(dot(reflect(-S,n),E),0.),26.)*(1.-land)*(1.-cl);
   em=ground*beam+vec3(1.,.78,.5)*glint*.55*day;em=mix(em,vec3(.95)*beam,cl*.72);
   // moonlight, just enough to see the shape of the land
   vec3 moon=mix(vec3(.004,.009,.026),vec3(.017,.026,.05)*(.6+.8*fine),land)+vec3(.012,.035,.07)*shore+vec3(.03,.016,.006)*textureLod(skin,st,5.).b*land;moon=mix(moon,vec3(.03,.04,.075),cl*.45);
   float g=textureLod(skin,st,0.).g,dark=1.-smoothstep(-.16,.06,sun);em+=moon*(1.-day)+(vec3(1.,.44,.1)*g*.55+vec3(1.,.74,.38)*g*g*1.7)*dark*(1.-cl*.6);
   float edge=pow(1.-abs(dot(n,E)),3.2),face=smoothstep(-.55,.5,sun);em+=vec3(.12,.36,1.)*edge*(.13+1.15*face)+vec3(1.,.36,.1)*edge*dusk*.35;b=vec3(0);gloss=0.;metal=1.;}
 else if(k==2){if(abs(n.y)<.5){float u=abs(n.x)>.5?wp.z:wp.x;vec2 q=vec2(u*2.1+seed*9.,wp.y*1.7),i=floor(q),f=fract(q);float on=step(.56,hash(i+seed*50.))*step(.22,f.x)*step(f.x,.78)*step(.25,f.y)*step(f.y,.8);vec3 w=mix(vec3(1.,.62,.24),vec3(.75,.85,1.),step(.86,hash(i+seed*7.)));em+=w*on*(.55+.6*hash(i+9.));}else b*=.7+.5*noise(wp.xz*3.);}
 else if(k==3){vec2 g=abs(fract(wp.xz/11.+.5)-.5)*11.;float d=min(g.x,g.y),far=length(wp.xz);float road=smoothstep(5.5-1.25,5.5-.95,max(g.x,g.y));b=mix(vec3(.02,.05,.035)+.03*noise(wp.xz*.8),vec3(.05,.045,.075),road);vec2 l=abs(fract(wp.xz/2.75)-.5);float lamp=exp(-7.*length(l-vec2(.0)))*road;em+=vec3(1.,.5,.14)*(lamp*1.3+road*.16)*smoothstep(400.,110.,far);em+=vec3(1.,.55,.2)*.1*smoothstep(200.,0.,far)*fbm(wp.xz*.07);float o=smoothstep(330.,840.,far);b*=1.-o;em=em*(1.-o)+fog*o;}
 else if(k==4){em+=vec3(1.,.72,.3)*(.3+rim);}
 else if(k==5){vec2 p=uv*vec2(20.,12.);float row=floor(p.y),on=step(.32,fract(p.y))*step(fract(p.y),.68)*step(1.,row)*step(row,10.)*step(1.,p.x)*step(p.x,18.-7.*hash(vec2(row,2.)))*step(.12,hash(vec2(floor(p.x*1.6),row)));b=vec3(.02);vec3 page=vec3(.9,.93,1.);float hot=step(abs(row-7.),.1)+step(abs(row-6.),.1)*step(p.x,9.);float swp=clamp(fract(time*.16)*3.-p.x/20.-(7.-row)*.5,0.,1.);page=mix(page,vec3(1.,.7,.1),hot*swp*step(.6,p.x)*step(p.x,18.));em+=mix(page,vec3(.1,.1,.3),on*.85)*.85;}
 else if(k==6){vec2 q=abs(fract(wp.xz*1.3)-.5);b*=.82+.3*noise(wp.xz*5.);b*=1.-.35*smoothstep(.47,.49,max(q.x,q.y));}
 else if(k==7){float s=fbm(n.xy*4.+n.z*3.+seed*30.);b*=.6+.9*s;em+=b*(.12+rim*1.1);}
 else if(k==8){float s=fbm(n.xz*5.+n.y*4.+seed*20.);b*=.45+1.2*s;em+=b*(.35+rim*.8);}
 else if(k==9){float s=smoothstep(.45,.55,fract(uv.x*9.));b=mix(b,b*.45,s);em+=b*(.2+rim*.6);}
 else if(k==13){if(uv.y>grow)discard;}
 else if(k==14){vec2 p=wp.xz;float far=length(p);p+=(vec2(noise(p*.03),noise(p*.03+9.))-.5)*16.;float row=floor(p.y/30.);vec2 q=vec2(p.x/44.+hash(vec2(row,3.))*.8,p.y/30.),id=vec2(floor(q.x),row),f=fract(q);float h=hash(id+2.),side=min(min(f.x,1.-f.x)*44.,min(f.y,1.-f.y)*30.);
   vec3 g=mix(vec3(.13,.3,.06),vec3(.3,.42,.1),h);g=mix(g,vec3(.72,.58,.08),step(.84,h));g=mix(g,vec3(.33,.2,.1),step(.1,h)*step(h,.2));g*=.86+.22*noise(wp.xz*.7)+.1*sin((h>.5?p.x:p.y)*2.6)*smoothstep(260.,40.,far);
   g=mix(g,vec3(.035,.11,.03),smoothstep(1.7,.8,side)*.85);float town=smoothstep(104.,96.,far);g=mix(g,vec3(.17,.33,.09)*(.85+.3*noise(wp.xz*.9)),town);
   float ring=mod(far-40.2,11.5),lane=step(39.,far)*step(far,100.)*smoothstep(1.5,1.2,abs(ring-0.));lane=max(lane,smoothstep(1.5,1.2,min(abs(wp.x+.4*wp.z),abs(wp.z-.5*wp.x)))*step(39.,far)*step(far,900.));g=mix(g,vec3(.3,.31,.33),lane);
   float lawn=smoothstep(37.2,36.8,far);g=mix(g,vec3(.17,.4,.09)*(.9+.16*step(.5,fract(wp.x/3.4))),lawn);float path=max(smoothstep(1.15,.95,min(abs(wp.x),abs(wp.z))),smoothstep(1.,.8,abs(far-9.)));g=mix(g,vec3(.72,.66,.54),path*lawn);b=g;float o=smoothstep(500.,2200.,far);b*=1.-o;em+=fog*o;}
 else if(k==15){if(abs(n.y)<.5){float u=abs(n.x)>.5?wp.z:wp.x;vec2 q=vec2(u*1.05,(wp.y+3.2)*.85),f=fract(q);float on=step(.2,f.x)*step(f.x,.8)*step(.3,f.y)*step(f.y,.82);b=mix(b,vec3(.05,.12,.2),on);gloss=mix(gloss,.95,on);}else b*=.85+.25*noise(wp.xz*2.);}
 else if(k==16){vec2 p=uv*vec2(20.,12.);float row=floor(p.y),t=fract(p.y),len=1.2+(row-1.)*.62+1.6*hash(vec2(row,6.)),way=hash(vec2(row,4.))>.42?1.:-1.;len*=.82+.18*sin(time*.8+row);b=vec3(.02);vec3 page=vec3(.95,.96,1.);float bar=step(.22,t)*step(t,.78)*step(1.,row)*step(row,10.)*step(0.,(p.x-11.)*way)*step((p.x-11.)*way,len);page=mix(page,way>0.?vec3(1.,.08,.32):vec3(.05,.4,.95),bar);page=mix(page,vec3(.45,.47,.6),step(.4,t)*step(t,.62)*step(1.,row)*step(row,10.)*step(.8,p.x)*step(p.x,2.2+1.6*hash(vec2(row,8.))));page=mix(page,vec3(.6,.62,.72),step(abs(p.x-11.),.05)*step(1.,p.y)*step(p.y,11.));em+=page*.9;}
 else if(k==17){float plank=floor(wp.x*2.2);b*=.82+.3*hash(vec2(plank,floor(wp.z*.5+hash(vec2(plank,1.))*4.)))+.08*noise(wp.xz*vec2(14.,1.5));b*=1.-.3*step(.965,fract(wp.x*2.2));}
 else if(k==10){em+=b*(.18+rim*.9);}`,
  bend: `if(k==7||k==8){p+=.05*sin(time*.9+p.zxy*2.3);}else if(k==12){p.xz+=vec2(.05,.03)*sin(time*1.2+p.y*4.);}`,
  back: `vec2 s=v*vec2(asp,1.);float r=1.-smoothstep(0.,1.,deep);c=mix(vec3(.018,.024,.075),vec3(.03,.03,.1),v.y*.5+.5)+vec3(.03,.05,.17)*exp(-dot(q,q)*.55);c=mix(c,vec3(.055,.012,.075)+vec3(.17,.035,.14)*exp(-dot(q,q)*.6),smoothstep(1.,2.,deep));
 for(int i=0;i<3;i++){float z=26.+float(i)*22.;vec2 g=s*z+float(i)*7.,id=floor(g),f=fract(g)-.5;float h=hash(id+float(i)*17.);if(h>.93){vec2 o=(vec2(hash(id+1.),hash(id+2.))-.5)*.6;float d=length(f-o);c+=mix(vec3(.7,.8,1.),vec3(1.,.85,.65),hash(id+4.))*smoothstep(.09,.0,d)*(.35+.65*sin(time*(.5+h)+h*90.)*.5+.3)*r;}}`,
};
