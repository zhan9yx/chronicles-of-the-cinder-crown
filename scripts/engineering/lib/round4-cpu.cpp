// Offline diagnostic for environments without a display server or Chromium.
// No scene composition or camera retargeting. Input ABI is round4-triangles.mjs.
// This is not Forward+; approximates direct light, sun shadows, AO and extinction.
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <iostream>
#include <vector>
#include <unordered_set>
#include <limits>
using namespace std;
struct V {
    float x=0,y=0,z=0;
    V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
    V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
    V operator*(float b)const{return {x*b,y*b,z*b};}
    V operator*(V b)const{return {x*b.x,y*b.y,z*b.z};}
    float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
    V cross(V b)const{return {y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
    V unit()const{return *this*(1.f/sqrtf(max(1e-18f,dot(*this))));}
};
istream& operator>>(istream& s,V& v){return s>>v.x>>v.y>>v.z;}
struct Vertex{V p,n,c;};
struct Triangle{Vertex v[3];float emission;uint32_t kind;};
static_assert(sizeof(Triangle)==116);
struct Light{V p,c;float energy,reach;};
struct Hit{float z=1e9f; V n,c;float glow=0;uint32_t kind=0;};
float sat(float a){return clamp(a,0.f,1.f);}
V mix(V a,V b,float t){return a*(1-t)+b*t;}
int W,H;
float focal,nearZ,farZ,energy,ambient,exposure,density,tile,ox,oz;
float solarDiameter;
bool night;
V eye,fwd,rightV,up,sun,radiance,sky,skyline,ambientTint,haze;
vector<Light> lights;
vector<Hit> pix;
unordered_set<uint64_t> resident;
uint64_t tileKey(int x,int z){return (uint64_t(uint32_t(x))<<32)|uint32_t(z);}
bool retreat(V p){
    return tile>0 && resident.count(tileKey(int(floorf((p.x-ox)/tile)),int(floorf((p.z-oz)/tile))));
}
struct Cascade {
    static constexpr int size=3072;
    vector<float> depth;
    V u,v,o;
    float step;
    explicit Cascade(float radius){
        step=radius*2/size;
        u=sun.cross({0,1,0}).unit()*(1/step);
        v=sun.cross(u).unit()*(1/step);
        o=eye+fwd*(radius*.36f);
        depth.assign(size*size,-1e8f);
    }
    V project(V p)const{
        V q=p-o;
        return {q.dot(u)+size*.5f,q.dot(v)+size*.5f,q.dot(sun)};
    }
    float visibility(V p,float slope)const{
        V q=project(p);
        if(q.x<2||q.x>=size-2||q.y<2||q.y>=size-2)return -1;
        float z=q.z+step*(.85f+1.75f*(1-slope));
        int idx=int(q.x)+int(q.y)*size,c=0;
        for(int j=-size;j<=size;j+=size)
            for(int i=-1;i<=1;i++)c+=depth[idx+j+i]<=z;
        return c/9.f;
    }
};
vector<Cascade> maps;
// Screen space, barycentric interpolation. Clip positions to the near plane
// before projection, so crossing wall and floor triangles never disappear.
void raster(const Triangle& tri, Cascade* shadow){
    V a[3];
    auto* v=tri.v;
    int w=shadow?Cascade::size:W,h=shadow?Cascade::size:H;
    for(int k=0;k<3;k++){
        if(shadow)a[k]=shadow->project(v[k].p);
        else{
            V q=v[k].p-eye;
            float r=1/max(nearZ,q.dot(fwd));
            a[k]={W*.5f+focal*r*q.dot(rightV),H*.5f-focal*r*q.dot(up),r};
        }
    }
    V l=a[1]-a[0],m=a[2]-a[0];
    float det=l.x*m.y-l.y*m.x;
    if(abs(det)<1e-6f)return;
    int x0=max(0,int(ceilf(min({a[0].x,a[1].x,a[2].x})-.5f)));
    int x1=min(w-1,int(floorf(max({a[0].x,a[1].x,a[2].x})-.5f)));
    if(x1<x0)return;
    int y0=max(0,int(ceilf(min({a[0].y,a[1].y,a[2].y})-.5f)));
    int y1=min(h-1,int(floorf(max({a[0].y,a[1].y,a[2].y})-.5f)));
    for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){
        float dx=x+.5f-a[0].x,dy=y+.5f-a[0].y;
        float b=(dx*m.y-dy*m.x)/det,c=(dy*l.x-dx*l.y)/det,t=1-b-c;
        if(min({b,c,t})<-1e-5f)continue;
        int idx=y*w+x;
        float z=t*a[0].z+b*a[1].z+c*a[2].z;
        if(shadow){
            shadow->depth[idx]=max(shadow->depth[idx],z);
            continue;
        }
        float depth=1/z;
        Hit& hit=pix[idx];
        if(depth>=min(farZ,hit.z))continue;
        t*=a[0].z*depth;b*=a[1].z*depth;c*=a[2].z*depth;
        if(tri.kind==3&&retreat(v[0].p*t+v[1].p*b+v[2].p*c))continue;
        hit={depth,(v[0].n*t+v[1].n*b+v[2].n*c).unit(),
             v[0].c*t+v[1].c*b+v[2].c*c,tri.emission,tri.kind};
    }
}
void draw(const Triangle& t){
    if(t.kind==8)return;
    if(t.kind!=1&&t.kind!=3&&t.kind!=6)for(auto& map:maps)raster(t,&map);
    Vertex clipped[5];
    int count=0;
    for(int i=0;i<3;i++){
        auto a=t.v[i],b=t.v[(i+1)%3];
        float x=(a.p-eye).dot(fwd)-nearZ,y=(b.p-eye).dot(fwd)-nearZ;
        if(x>=0)clipped[count++]=a;
        if((x>=0)!=(y>=0)){
            float r=x/(x-y);
            clipped[count++]={mix(a.p,b.p,r),mix(a.n,b.n,r),mix(a.c,b.c,r)};
        }
    }
    for(int i=2;i<count;i++)
        raster({{clipped[0],clipped[i-1],clipped[i]},t.emission,t.kind},nullptr);
}
float ao(int x,int y,float depth) {
    float f=0;
    int offset=clamp(int(0.25f*focal/depth),2,16);
    for(int k:{2,offset,offset*2})for(int j:{-k,0,k})for(int i:{-k,0,k}){
        if((i==0&&j==0)||x+i<0||x+i>=W||y+j<0||y+j>=H)continue;
        float d=depth-pix[(y+j)*W+x+i].z;
        float gap=k*depth/focal;
        if(d>gap*.55f&&d<max(.28f,5*gap))f+=sat(d/(gap+.0001f));
    }
    return 1-.042f*f;
}
float display(float x){
    x=max(0.f,x*exposure);
    // A smooth shoulder, applied to the whole image rather than each asset.
    return sqrtf(sat((x*(1.5f*x+.47f))/(x*(1.5f*x+.77f)+.55f)));
}
V shade(int x,int y) {
    const Hit& a=pix[y*W+x];
    V ray=fwd+rightV*((x+.5f-W*.5f)/focal)+up*((H*.5f-y-.5f)/focal);
    V dir=ray.unit();
    float angle=sat(dir.dot(sun));
    V air=mix(skyline,sky,powf(sat(dir.y*1.25f),.57f));
    if(a.z>=1e8f){
        float disk=sat((angle-cosf(solarDiameter*.008726646f))*focal*150+.5f);
        float scatter=.045f*powf(angle,30)+.16f*powf(angle,630);
        return air+radiance*(energy*(scatter+(night?.9f:2.f)*disk));
    }
    V p=eye+ray*a.z,n=a.n;
    if(n.dot(dir)>0)n=n*(-1);
    V c=a.c;
    float face=sat(n.dot(sun));
    float lit=1;
    if(a.kind!=6&&face>0)for(auto const& map:maps){
        float f=map.visibility(p,face);
        if(f>=0){lit=f;break;}
    }
    float edge=ao(x,y,a.z);
    V base=c*c;
    V lamp{};
    for(const auto& l:lights) {
        V d=l.p-p;
        float r2=d.dot(d);
        if(r2>=l.reach*l.reach)continue;
        float r=sqrtf(max(.00001f,r2)),att=sat(1-r/l.reach);
        lamp=lamp+l.c*(l.energy*att*att*(.15f+.85f*sat(n.dot(d)*(1/r)))/(1+.19f*r2));
    }
    V env=mix(ambientTint,V{1,1,1},.23f)*(ambient*(.94f+.33f*n.y));
    V col=base*(env*edge+radiance*(lit*face*energy*.64f)+lamp)*edge+base*a.glow;
    if(a.kind==1){
        V refl=dir-n*(2*dir.dot(n));
        float f=.06f+.56f*powf(1-abs(dir.dot(n)),3.f);
        col=mix(col,air*air,f)+radiance*(lit*energy*powf(sat(sun.dot(refl)),128));
    }
    float dist=sqrtf((p-eye).dot(p-eye));
    float fog=1-expf(-dist*density);
    V graded={display(col.x),display(col.y),display(col.z)};
    return mix(graded,mix(haze,air,.4f),fog);
}
int main(int argc, char** argv) {
    if(argc!=2)return 2;
    int count;
    float fov;
    cin>>W>>H>>eye>>fwd>>up>>fov>>nearZ>>farZ>>sun>>radiance>>energy>>ambientTint>>ambient
       >>sky>>skyline>>exposure>>solarDiameter>>night>>haze>>density>>tile>>ox>>oz>>count;
    if(!cin||count<0||count>100000)return 3;
    for(int i=0;i<count;i++){int x,z;cin>>x>>z;resident.insert(tileKey(x,z));}
    cin>>count;
    if(!cin||W<=0||H<=0||W>7680||H>4320||count<0||count>4096)return 3;
    lights.resize(count);
    for(auto& l:lights)cin>>l.p>>l.c>>l.energy>>l.reach;
    if(!cin||nearZ<=0||farZ<=nearZ||fov<1||fov>=180)return 4;
    fwd=fwd.unit();rightV=fwd.cross(up).unit();up=rightV.cross(fwd).unit();sun=sun.unit();
    focal=H*.5f/tanf(fov*3.14159265f/360);
    pix.resize(W*H);
    for(float r:{32.f,160.f,640.f})maps.emplace_back(r);
    FILE* file=fopen(argv[1],"rb");
    if(!file)return 5;
    vector<Triangle> buffer(8192);
    size_t n;
    while((n=fread(buffer.data(),sizeof(Triangle),buffer.size(),file))!=0)
        for(size_t i=0;i<n;i++)draw(buffer[i]);
    if(ferror(file))return 6;
    fclose(file);
    vector<uint8_t> rgb;
    rgb.reserve(W*H*3);
    for(int y=0;y<H;y++)for(int x=0;x<W;x++){
        V q=shade(x,y);
        for(float s:{q.x,q.y,q.z})rgb.push_back(uint8_t(sat(s)*255+.5f));
    }
    return fwrite(rgb.data(),1,rgb.size(),stdout)==rgb.size()?0:7;
}
