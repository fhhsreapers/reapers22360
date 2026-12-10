import sys, re, collections, numpy as np, trimesh, fast_simplification as fs
src,out,keep=sys.argv[1],sys.argv[2],float(sys.argv[3])
pat=re.compile(r"Gripforce|Roller|Screw|Omni Wheel|Odometry|Bearing|Gecko|Pinion|Gear",re.I)
sc=trimesh.load(src, force='scene'); par=sc.graph.transforms.parents
def chain(n):
    out=[]
    while n in par: n=par[n]; out.append(str(n))
    return out
groups=collections.defaultdict(list); small=collections.defaultdict(list)
for name in sc.graph.nodes_geometry:
    T,g=sc.graph[name]; m=sc.geometry[g]
    bc=getattr(m.visual.material,'baseColorFactor',None)
    col=tuple(np.round(np.array(bc if bc is not None else [255]*4)[:3]).astype(int))
    mm=trimesh.Trimesh(m.vertices,m.faces,vertex_normals=m.vertex_normals,process=False); mm.apply_transform(T)
    ch=chain(name)
    hit=next((i for i,c in enumerate(ch) if pat.search(c)),None)
    if hit is not None: small[(ch[hit],id(par.get(ch[hit])) and ch[hit+1] if hit+1<len(ch) else '',col)].append(mm)
    else: groups[col].append(mm)
st=0; sr=0
for (pn,_,col),ms in small.items():
    M=trimesh.util.concatenate(ms); M=trimesh.Trimesh(M.vertices,M.faces,process=False); M.merge_vertices(); n=len(M.faces); st+=n
    if n>60:
        v,f=fs.simplify(M.vertices.astype(np.float32),M.faces.astype(np.int32),target_reduction=1-max(keep,60/n))
        M=trimesh.Trimesh(v,f,process=True)
    M=trimesh.graph.smooth_shade(M,angle=np.radians(40)); sr+=len(M.faces)
    groups[col].append(M)
print("small parts",len(small),st,"->",sr)
outsc=trimesh.Scene()
for col,ms in groups.items():
    M=trimesh.util.concatenate(ms)
    mat=trimesh.visual.material.PBRMaterial(baseColorFactor=list(col)+[255],metallicFactor=0.1,roughnessFactor=0.6)
    M.visual=trimesh.visual.TextureVisuals(material=mat)
    outsc.add_geometry(M,geom_name="c%02x%02x%02x"%col)
print("tris",sum(len(g.faces) for g in outsc.geometry.values()))
outsc.export(out)
