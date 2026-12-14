"""Small still lifes for the catalogue, sharing the waterfront materials."""
from pathlib import Path
defs=(Path(__file__).parent/'atlas.py').read_text().split("group('Gallery')")[0]
exec(defs)
group('Set')
scene.world=b.data.worlds.new('Daylight')
scene.world.use_nodes=True
scene.world.node_tree.nodes.get('Background').inputs[0].default_value=(.85,.83,1,1)
scene.world.node_tree.nodes.get('Background').inputs[1].default_value=.86
b.ops.object.light_add(type='AREA',location=(-3,-3,7))
sun=b.context.object;sun.data.energy=1050;sun.data.shape='DISK';sun.data.size=3;sun.data.color=(1,.85,.71)
sun.rotation_euler=Vector((3,3,-7)).to_track_quat('-Z','Y').to_euler()
b.ops.object.camera_add(location=(3.5,-7,5.9))
cam=b.context.object;scene.camera=cam
cam.rotation_euler=(Vector((0,0,.65))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type='ORTHO';cam.data.ortho_scale=4.15
scene.render.engine='CYCLES';scene.cycles.samples=6;scene.cycles.use_denoising=True
scene.render.resolution_x=480;scene.render.resolution_y=360
graphite=mat('Slate','433748',.24)
sky=mat('Iris','9897bf')
def letter(p,word,m,size,rot=0):
    d=b.data.curves.new('Character','FONT');d.body=word;d.size=size;d.extrude=.02;d.bevel_depth=.008
    d.align_x='CENTER';d.align_y='CENTER'
    o=b.data.objects.new(word,d);scene.collection.objects.link(o)
    o.location=p;o.rotation_euler.z=rot;finish(o,m)
def render(n,bg):
    box((0,0,-.11),(40,40,.22),bg)
    scene.render.filepath=str(out/(n+'.png'))
    b.ops.render.render(write_still=True)
    for o in list(parent.children):b.data.objects.remove(o,do_unlink=True)
for i,c in enumerate(['<','/','>']):
    x=i-.99;y=0 if i!=1 else .36
    box((x,y,.39),(.97,1.14,.78),[graphite,copper,graphite][i],.125)
    box((x,y,.799),(.81,.96,.16),[sky,gold,lilac][i],.079)
    letter((x,y,.88),c,stone,.69)
render('code',lilac)
for j,m in enumerate([ink,dusk,sky,rose,gold]):
    a=1.14-j*.54
    box((.96*sin(a),-.97+.96*cos(a),.106*j+.06),(.77,2.39,.102),m,.048,(0,0,-a))
    box((1.72*sin(a),-.97+1.72*cos(a),.106*j+.115),(.58,.58,.014),stone,.004,(0,0,-a))
disc((0,-.97,.549),.137,.065,copper)
render('design',rose)
disc((0,0,.14),1.45,.25,graphite)
for j in range(16):ring((0,0,.265),.55+j*.055,.013,ink)
disc((0,0,.265),.49,.04,rose)
disc((0,0,.32),.08,.09,gold)
ribbon([(1.3,.94,.27),(1.3,.94,.49),(.98,-.36,.49),(.69,-.71,.49)],.055,gold)
box((.69,-.71,.42),(.22,.5,.25),stone,.05,(0,0,-.72))
render('music',dusk)
for i,m in enumerate([ink,sky,rose]):
    a=-.31+i*.39
    for z,h,w,n in [(.045,.09,1.85,m),(.23,.29,1.73,vellum),(.41,.09,1.85,m)]:
        box((0,0,z+i*.46),(w,2.17,h),n,.04,(0,0,a))
letter((0,0,1.405),'Aa',ink,.96,.47)
render('languages',sand)
disc((0,0,.09),.65,.18,ink)
disc((0,0,.25),.48,.15,gold)
orb((0,0,1.27),.88,sky)
for i in range(-3,4):
    a=.4*i
    ring((0,0,1.27+.88*sin(a)),.88*cos(a),.022,gold)
for j in range(7):ring((0,0,1.27),.88,.021,gold,(pi/2,0,pi*j/7))
ring((0,0,1.27),1.05,.055,copper,(pi/2,0,.2))
render('study',lilac)
disc((0,0,.24),1.19,.48,copper,.09)
disc((0,0,.49),1.09,.09,stone)
ring((0,0,.56),1.12,.055,gold)
for j in range(12):
    a=j*pi/6
    box((.86*sin(a),.86*cos(a),.55),(.065,.19,.06),ink,0,(0,0,-a))
for a,r in [(.31,.77),(-.86,.55)]:
    box((r*.5*sin(a),r*.5*cos(a),.6),(.089,r,.08),ink,.025,(0,0,-a))
disc((0,0,.66),.092,.11,gold)
render('time',rose)
box((0,0,.72),(2.53,.9,1.44),graphite,.126)
box((0,0,1.31),(2.53,.92,.33),stone,.093)
box((-.23,0,1.52),(1.1,.8,.48),ink,.12)
box((-.23,-.41,1.57),(.62,.05,.24),gold)
disc((.89,0,1.53),.212,.21,copper)
for y,r,h,m in [(-.47,.66,.17,gold),(-.74,.598,.43,ink),(-.98,.56,.06,copper),(-1.04,.49,.05,graphite),(-1.07,.36,.04,sky),(-1.11,.27,.03,graphite)]:
    disc((-.19,y,.69),r,h,m,.024,64,(pi/2,0,0))
orb((-.31,-1.17,.77),.061,vellum)
render('photo',sand)
for j,r in enumerate([1,.83,.63,.44,.27]):
    o=orb((sin(j*4)*.22,0,.22+j*.395),r,[rose,graphite,lilac,stone,gold][j])
    o.scale=(1.21,.89,.23/r);o.rotation_euler.z=j
render('growth',dusk)
