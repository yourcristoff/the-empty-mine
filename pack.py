"""Pack chosen KayKit models (CC0) into models.js. Usage: python3 pack.py <path to Assets/gltf>"""
import json,sys,os,glob,base64,struct,array
src=sys.argv[1]
WANT='''hex_grass hex_water building_castle_red building_home_A_red building_home_B_red building_blacksmith_red building_market_red building_tavern_red building_lumbermill_red building_windmill_red building_mine_red building_tower_A_red building_tower_catapult_red building_barracks_red building_archeryrange_red building_grain
mountain_A_grass_trees mountain_B_grass_trees mountain_C_grass trees_A_large trees_A_medium trees_B_medium cloud_big cloud_small tent flag_red building_church_red building_tower_base_red building_tower_B_red crate_A_big crate_B_big barrel resource_lumber building_destroyed'''.split()
paths={os.path.basename(p)[:-5]:p for p in glob.glob(src+'/**/*.gltf',recursive=True)}
out={}
for n in WANT:
    g=json.load(open(paths[n]));b=open(os.path.join(os.path.dirname(paths[n]),g['buffers'][0]['uri']),'rb').read()
    def acc(i):
        a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];k={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']]
        t={5126:'f',5123:'H',5125:'I'}[a['componentType']];o=v.get('byteOffset',0)+a.get('byteOffset',0)
        return array.array(t,b[o:o+a['count']*k*struct.calcsize(t)])
    parts=[]
    def walk(i,off):
        nd=g['nodes'][i];t=[off[j]+(nd.get('translation') or [0,0,0])[j] for j in range(3)]
        if nd.get('rotation') or nd.get('scale'): print('note: rotation/scale ignored on',n,nd)
        if 'mesh' in nd:
            for p in g['meshes'][nd['mesh']]['primitives']:
                A=p['attributes'];P=acc(A['POSITION']);m=max(abs(x) for x in P) or 1
                e=lambda t,x:base64.b64encode(array.array(t,x).tobytes()).decode()
                parts.append({'t':t,'s':m,'p':e('h',(round(x/m*32767) for x in P)),'n':e('b',(round(max(-1,min(1,x))*127) for x in acc(A['NORMAL']))),'u':e('H',(round(max(0,min(1,x))*65535) for x in acc(A['TEXCOORD_0']))),'i':e('H',acc(p['indices']))})
        for c in nd.get('children',[]): walk(c,t)
    for r in g['scenes'][g.get('scene',0)]['nodes']: walk(r,[0,0,0])
    out[n]=parts
    if len(parts)>1: print(n,[p['t'] for p in parts])
tex=base64.b64encode(open(glob.glob(src+'/tiles/base/*.png')[0],'rb').read()).decode()
open('models.js','w').write('// KayKit Medieval Hexagon Pack by Kay Lousberg, www.kaylousberg.com, CC0. Built by pack.py.\nvar MODELS='+json.dumps(out,separators=(',',':'))+';\nvar TEX="data:image/png;base64,'+tex+'";\n')
print(os.path.getsize('models.js'))
