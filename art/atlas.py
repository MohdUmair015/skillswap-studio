"""Build the waterfront in metres. X points east, Y inland, Z up."""
import bpy as b, math, random, os, sys
from pathlib import Path
from math import sin,cos,pi,tau
from mathutils import Vector, noise
b.ops.wm.read_factory_settings(use_empty=True)
out=Path(__file__).resolve().parent/'build'
out.mkdir(exist_ok=True)
scene=b.context.scene
random.seed(21)
def mat(n,h,m=0,r=.7):
    a=b.data.materials.new(n)
    a.use_nodes=True
    shader=a.node_tree.nodes.get("Principled BSDF")
    shader.inputs['Base Color'].default_value=tuple((v/255)**2.2 for v in bytes.fromhex(h))+(1,)
    shader.inputs['Metallic'].default_value=m
    shader.inputs['Roughness'].default_value=r
    return a
rose=mat("Fresco","e9b9a6")
sand=mat("Travertine","f5d7bf")
stone=mat("Calcite","f4e3d4")
dusk=mat("Porphyry","b08fa0")
gold=mat("Aurum","ffc68a",.84,.24)
copper=mat("Patina","ad593c",.7,.3)
ink=mat("Binding","623741",.17,.5)
vellum=mat("Vellum","fff4da",0,.45)
pearl=mat("Nacre","eee7fb",.29,.18)
lilac=mat("Dolomite","b6a0bd")
groups={}
def group(n,p=(0,0,0),rot=(0,0,0)):
    global parent
    parent=b.data.objects.new(n,None)
    scene.collection.objects.link(parent)
    parent.location=p
    parent.rotation_euler=rot
    groups[n]=parent
    return parent
def finish(o,m,bev=0,smooth=False):
    o.parent=parent
    o.data.materials.append(m)
    if bev:
        mod=o.modifiers.new('Honed edges','BEVEL')
        mod.width=bev
        mod.segments=3 if bev>.03 else 2
        mod.harden_normals=True
        mod=o.modifiers.new('Normals','WEIGHTED_NORMAL')
        mod.keep_sharp=True
    if smooth:
        for f in o.data.polygons: f.use_smooth=True
    return o
def mesh(v,f,m,bv=0,s=False):
    d=b.data.meshes.new(m.name)
    d.from_pydata(v,[],f)
    d.update()
    o=b.data.objects.new(m.name,d)
    scene.collection.objects.link(o)
    return finish(o,m,bv,s)
def box(p,d,m,bv=.02,rot=(0,0,0)):
    # consistent winding, individual chamfers in world units
    v=[(x*d[0]/2,y*d[1]/2,z*d[2]/2) for z in (-1,1) for x,y in [(-1,-1),(1,-1),(1,1),(-1,1)]]
    o=mesh(v,[(3,2,1,0),(4,5,6,7)]+[(i,(i+1)%4,(i+1)%4+4,i+4) for i in range(4)],m,bv)
    o.location=p;o.rotation_euler=rot
    return o
def disc(p,r,h,m,bv=.02,n=72,rot=(0,0,0)):
    b.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=h,location=p,rotation=rot)
    return finish(b.context.object,m,bv)
def ring(p,r,w,m,rot=(0,0,0),n=112):
    b.ops.mesh.primitive_torus_add(major_segments=n,minor_segments=8,major_radius=r,minor_radius=w,location=p,rotation=rot)
    return finish(b.context.object,m,0,True)
def orb(p,r,m,n=32):
    b.ops.mesh.primitive_uv_sphere_add(segments=n,ring_count=n//2,radius=r,location=p)
    return finish(b.context.object,m,0,True)
def ribbon(path,w,m):
    d=b.data.curves.new("Wire","CURVE"); d.dimensions='3D'; d.bevel_depth=w;d.bevel_resolution=1
    q=d.splines.new("POLY")
    q.points.add(len(path)-1)
    for a,p in zip(q.points,path):a.co=(*p,1)
    o=b.data.objects.new('Gilt',d);scene.collection.objects.link(o)
    return finish(o,m)
def arch(x,y,r,z,h,t,m):
    # intrados, front and rear spandrels, lintel
    v=[];f=[]
    for i in range(49):
        a=i*pi/48
        for dy,dz in [(-t/2,0),(t/2,0),(t/2,1),(-t/2,1)]:
            v.append((x+r*cos(a),y+dy,h if dz else z+r*sin(a)))
        if i:
            for j in range(4):
                k=(i-1)*4+j;l=(i-1)*4+(j+1)%4
                f.append((k,l,l+4,k+4))
    mesh(v,[q[::-1] for q in f],m,.018)
def facade(y,edges,h,t,m):
    last=edges[0]
    for x,r,z in edges[1:-1]:
        box(((last+x-r)/2,y,(h-2)/2),(x-r-last,t,h+2),m,0)
        arch(x,y,r,z,h,t,m)
        last=x+r
    box(((last+edges[-1])/2,y,(h-2)/2),(edges[-1]-last,t,h+2),m,0)
group('Gallery')
facade(5,[-37,(-20,4,6),(-11.8,1.15,5), (5.35,4.9,5.75),(13,1.5,5.5),(19.5,2.4,6),(25,2.4,6),38],16,1.45,rose)
facade(14,[-38,(-22,2.5,5),(-15.5,2.5,5),(-9,2.5,5),(-2.5,2.5,5),(4,2.5,5),(10.5,2.5,5),(17,2.5,5),(23.5,2.5,5),36],8.4,1,stone)
# Interrupt far arcade to open a sightline to the mountains
for o in list(parent.children):
    if o.location.y==14 and 0<o.location.x<14 or (o.location.length==0 and o.data.vertices[0].co.y>12 and 3<o.data.vertices[0].co.x<15):
        b.data.objects.remove(o,do_unlink=True)
for x in [-12.9,10.8,15.2,29]:
    box((x,2.2,5.8),(1.1,3,13),sand,.045)
# curved flight, individual courses and bullnose lip
def steps(cx,cy,r0,num,width,start,step,run,m):
    for i in range(num):
        r=r0-i*run
        z=start+i*step
        v=[];f=[]
        for j in range(49):
            a=(j/48-.5)*width
            for dr,dz in [(0,-step-.03),(0,0),(-run-.12,0),(-run-.12,-step-.03)]:
                v.append((cx+(r+dr)*sin(a),cy-(r+dr)*cos(a),z+dz))
            if j:
                for k in range(4):
                    a1=(j-1)*4+k;a2=(j-1)*4+(k+1)%4
                    f.append((a1,a2,a2+4,a1+4))
        f.extend([(3,2,1,0),tuple(range(192,196))])
        mesh(v,[q[::-1] for q in f],m,.014)
steps(4,2.8,8.05,12,1.23,.08,.147,.325,stone)
disc((4,1.9,.82),3.9,1.76,sand,.045,100)
disc((4,1.9,1.725),3.92,.08,stone,.025,100)
for z,r,h,m in [(1.8,2.1,.09,rose),(1.88,1.95,.08,gold),(2.05,1.84,.3,sand),(2.24,1.91,.1,stone),(2.32,1.68,.07,copper)]:
    disc((4,.95,z),r,h,m)
for i in range(11):
    box((8.7+i*.28,2.3,.1+i*.12),(1.6,3,2.25+i*.24),rose)
for x,y,r in [(-9.1,-3,1.22),(9.7,-3,1.36),(-25,0,1.8),(14,-2,.77),(28,-1,1.4)]:
    disc((x,y,6),r,14,sand,.04,96)
    for i in range(52):
        a=i*tau/52
        disc((x+r*cos(a),y+r*sin(a),6.1),r*.046,12,stone,0,8)
    for z,s,h in [(.1,1.26,.42),(.37,1.16,.16),(.52,1.1,.15)]:
        disc((x,y,z),r*s,h,stone)
# layered eroded hills, using Blender's coherent noise
for layer in range(3):
    m=mat("Ridge"+str(layer),["ac89a0","c29fb5","ad9abb"][layer])
    v=[];f=[]
    for j in range(15):
        for i in range(181):
            x=i*.64-57;y=26+layer*10+j*.66
            h=2+1.45*layer+1.9*sin(x*.28+layer*2)+1.2*cos(x*.55+layer)
            z=-1+(h+1)*sin(j*pi/21)+noise.fractal(Vector((x*.23,y*.23,layer)),.83,2,5)*1.15
            v.append((x,y,z))
            if j and i:
                n=j*181+i;f.append((n-182,n-181,n,n-1))
    mesh(v,f,m,0,True)
for x,y,r in [(-6,-4.1,.84),(-4.9,-4,.4),(-5.3,-4.6,.21),(6.4,-5.2,.6),(5.7,-5.4,.23),(-2,3,.72),(-13,1.1,1.6)]:
    b.ops.mesh.primitive_ico_sphere_add(subdivisions=4,radius=r,location=(x,y,.04))
    o=b.context.object
    for v in o.data.vertices:
        v.co*=1+.24*noise.fractal(v.co*1.9,.66,2,5)
    o.scale=(1.22,.87,.86);finish(o,sand,0,True)
# A sewn folio. Each leaf has a different camber and a slight curl towards the fore edge.
bookpos=(4,.38,3.16)
tilt=(.38,-.105,-.49)
def leaf(side,angle,lift,material,thick,cover=False):
    length=2.87 if cover else 2.78
    width=1.62 if cover else 1.54
    def point(t,u):
        a=angle*(1-.33*t)+(.09*u*t if not cover else 0)
        hump=(.31 if not cover else .13)*sin(pi*t)**.8
        return (side*(.055+t*length*cos(a)),u*width+.14*t*sin(angle),lift+t*length*sin(a)+hump+.115*u*u*t+.065*u*sin(pi*t))
    v=[point(i/24,j/3-1) for i in range(25) for j in range(7)]
    f=[(i*7+j,i*7+7+j,i*7+8+j,i*7+1+j)[::side] for i in range(24) for j in range(6)]
    o=mesh(v,f,material,0,True)
    mod=o.modifiers.new("Page edges","SOLIDIFY");mod.thickness=thick
    if cover or angle>.53:
        ribbon([point(i/24,-1) for i in range(25)],.018 if cover else .009,gold)
        ribbon([point(1,j/8-1) for j in range(17)],.016 if cover else .009,gold)
    return point
group("Folio",bookpos,tilt)
for side in (-1,1):
    leaf(side,.155,-.11,ink,.126,True)
    for i in range(9):leaf(side,.17+.007*i,-.085+i*.028,vellum if i%3 else sand,.026)
    for i,a in enumerate([.31,.46,.66,.94,1.22,1.53]):
        if i>=2:group(('Recto' if side>0 else 'Verso')+str(i),bookpos,tilt)
        fn=leaf(side,a*(1.04 if side<0 else .86),.16+i*.021,vellum if i%2 else stone,.016)
        if i==5:
            for u in (-.9,.9):ribbon([fn(i/24,u) for i in range(2,24)],.009,gold)
            for j in range(-6,7):
                ribbon([fn(i/24,j*.11) for i in range(5,20-(j%4))],.0055,rose)
    parent=groups['Folio']
disc((0,0,-.09),.19,3.34,ink,.015,36,(pi/2,0,0))
for y in (-1.65,-1.5,-1.34,0,1.34,1.5,1.65):ring((0,y,-.09),.19,.023,gold,(pi/2,0,0),32)
# orbital page markers
group("Meridian",(4,.5,4.42),(.97,.23,-.36))
ring((0,0,0),3.29,.023,gold)
ring((0,0,0),3.36,.009,gold)
for a,r in [(.65,.14),(1.27,.06),(2.45,.19),(3.33,.08),(5.3,.1)]:
    orb((3.29*cos(a),3.29*sin(a),0),r,gold)
group('Pearls')
orb((4.12,.52,6.39),.64,pearl,64)
orb((6.62,-1.24,2.42),.89,pearl,48)
orb((.82,-.92,1.81),.46,gold)
exec((out.parent/"objects.py").read_text())
exec((out.parent/"finish.py").read_text())
