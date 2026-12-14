# The mint: a reeded medal with raised lettering, radial engine turning,
# a paired page monogram, a suspension yoke and a calibrated moving ring.
front=(pi/2,0,0)
group("Mint")
for z,r,h,m in [(.05,3,.28,rose),(.27,2.8,.2,sand),(.41,2.48,.09,gold),(.6,2.4,.34,stone),(.82,2.5,.12,sand),(.92,2.09,.1,gold),(1.02,1.89,.13,ink)]:
    disc((-18,0,z),r,h,m)
for side in (-1,1):
    x=-18+2.24*side
    disc((x,0,1.82),.082,2.29,copper)
    for z in (1,1.24,2.69,2.88):disc((x,0,z),.137,.09,gold)
    orb((x,0,3),.18,gold)
    disc((x-.19*side,0,3),.058,.49,gold,.01,24,(0,pi/2,0))
group("Axis",(-18,0,3))
for r,w in [(1.91,.03),(1.86,.012),(2.02,.017)]:ring((0,0,0),r,w,gold,front)
for i in range(60):
    a=i*tau/60
    box((1.97*sin(a),0,1.97*cos(a)),(.014,.025,.095 if i%5==0 else .046),gold,0,(0,a,0))
for z in (-1.87,1.87):orb((0,0,z),.095,copper)
group("Token",(-18,0,3),(0,0,.22))
disc((0,0,0),1.56,.29,copper,.055,144,front)
for i in range(128):
    a=tau*i/128
    box((1.556*sin(a),0,1.556*cos(a)),(.031,.198,.037),gold,.007,(0,a,0))
def relief(x,z,a,letter,size,side):
    d=b.data.curves.new('Letter','FONT');d.body=letter;d.align_x='CENTER';d.align_y='CENTER'
    d.extrude=.019;d.bevel_depth=.003;d.bevel_resolution=1;d.resolution_u=5;d.size=size
    o=b.data.objects.new('Stamp',d);scene.collection.objects.link(o)
    o.location=(x*side,-.18*side,z);o.rotation_euler=(pi/2,0,pi*(side-1)/2)
    from mathutils import Matrix
    o.rotation_euler=(o.rotation_euler.to_matrix()@Matrix.Rotation(-a,3,'Z')).to_euler()
    finish(o,gold)
for side in (-1,1):
    disc((0,-.145*side,0),1.48,.045,gold,.019,128,front)
    disc((0,-.165*side,0),1.325,.019,ink,.008,128,front)
    for r,w in [(1.47,.045),(1.375,.014),(1.32,.022),(.945,.024),(.89,.009)]:
        ring((0,-.178*side,0),r,w,gold,front)
    for word,up in [('SKILLSWAP',1),('TIME CREDIT',-1)]:
        for i,c in enumerate(word):
            a=(i-(len(word)-1)/2)*.226
            if c!=' ':relief(1.13*sin(a),1.13*up*cos(a),a*up,c,.27,side)
    for i in range(80):
        a=tau*i/80
        box((1.414*sin(a),-.176*side,1.414*cos(a)),(.017,.016,.044),copper,0,(0,a,0))
    for hand in (-1,1):
        for i in (-1,0,1):orb((hand*1.13*cos(i*.17),-.189*side,1.13*sin(.17*i)),.055 if i==0 else .026,gold,12)
        for k in range(3):
            v=[]
            for i in range(21):
                t=i/20
                x=.036+(.65-k*.085)*t;z=-.44+k*.082+.18*sin(t*1.66)+k*.102*t+.03*t
                for dz in (0,.058+.18*t if k==2 else .038):
                    v.append((x*hand,-.21*side,z+dz))
            o=mesh(v,[(2*i,2*i+2,2*i+3,2*i+1)[::side*hand] for i in range(20)],gold)
            o.modifiers.new("Relief","SOLIDIFY").thickness=.036
        ribbon([(hand*.19*sin(i*pi/12),-.214*side,.17+.45*(i/12)) for i in range(13)],.029,gold)
    for i in range(4):
        ribbon([((.78+.046*sin(32*a+i*pi/2))*sin(a),-.183*side,(.78+.046*sin(32*a+i*pi/2))*cos(a)) for a in [j*tau/256 for j in range(257)]],.008,copper)
# atelier: drafting table with a terrestrial armillary, stacked folios, pencil pot and anglepoise lamp
group("Desk",(20,0,0))
disc((0,0,.2),4.2,.63,sand)
disc((0,0,.54),4.25,.095,stone)
for h in (-1,1):
    for side in (-1,1):
        box((h*1.78,.6*side,1.19),(.15,.16,1.65),ink,.03,(-side*.29,0,0))
    box((h*1.78,0,1.09),(.12,1.51,.12),gold)
box((0,0,2),(4.85,1.95,.16),ink,.045)
box((0,0,2.1),(4.97,2.02,.08),gold)
box((0,0,2.17),(5,2.04,.09),stone)
for i in range(4):
    a=i*.18-.21
    for h,m,d,w in [(0,ink,.036,.99),(.09,vellum,.144,.93),(.18,dusk,.036,.99)]:
        box((-1.59,0,2.23+i*.222+h),(w,1.4,d),m,.014,(0,0,a))
for z,r,h,m in [(2.27,.57,.11,ink),(2.37,.48,.08,gold),(2.55,.11,.29,copper)]:
    disc((.4,0,z),r,h,m)
orb((.4,0,3.53),.72,pearl,48)
for i in range(6):ring((.4,0,3.53),.728,.012,gold,(pi/2,0,i*pi/6))
for i in range(-3,4):
    a=i*.33
    ring((.4,0,3.53+.73*sin(a)),.73*cos(a),.014,gold)
ring((.4,0,3.53),.89,.048,copper,front)
ring((.4,0,3.53),1.02,.022,gold,(.36,.32,0))
for h in (-1,1):orb((.4,0,3.53+h*.915),.076,gold)
disc((1.84,-.26,2.48),.22,.56,copper)
for i in range(11):
    a=random.uniform(-.32,.32)
    box((1.84+a,-.29+random.uniform(-.12,.12),2.79),(.056,.056,.98+random.random()*.33),random.choice([gold,ink,sand]),.009,(0,a*1.65,0))
disc((-2,.64,2.255),.29,.085,gold)
for x,z,a in [(-2.24,2.99,-.31),(-1.95,4.13,.86)]:
    box((x,.64,z),(.056,.056,1.48),copper,.01,(0,a,0))
orb((-2.49,.64,3.67),.108,gold)
b.ops.mesh.primitive_cone_add(vertices=48,radius1=.41,radius2=.14,depth=.49,location=(-1.33,.64,4.47),rotation=(0,-.39,0))
finish(b.context.object,gold,.025)
orb((-1.26,.64,4.26),.18,vellum)
# Journey passes through a sequence of receding arches
group("Passage")
for j in range(5):
    y=7+j*3.65
    facade(y,[9,(13,2.23,4.8),17],8.1,.71,rose if j%2 else sand)
    for k in range(4):
        box((13,y-1.5+k*.908,.1+j*.26+k*.065),(4,.89,.45),stone)
