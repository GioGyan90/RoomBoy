import * as T from 'three';
import {mirrorTrianglesX} from './mirrorTriangulation';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';

type Cage={vertices:number[][];faces:number[][]};
export function startTopologyExhibition(){
 const root=document.createElement('main');
 root.style.cssText='position:fixed;inset:0;z-index:9999;background:#252b33;color:#eef2f5;display:flex;flex-direction:column;font:14px system-ui';
 document.body.append(root);
 const headVersions=[
  ['stage1','01 颅骨','stage1-cranium.json'],
  ['stage2','02 下颌与颈部','stage2-cranium-neck.json'],
  ['stage3','03 面部纵向布线','stage3-face-routing.json'],
  ['stage4','04 鼻部与眉弓（旧）','stage4-nose-brow.json'],
  ['stage4-calibrated','04B 参考图校准','stage4-calibrated.json'],
  ['stage4-c','04C 局部鼻部布线','stage4-c.json'],
  ['stage4-d','04D 眉弓深度校准','stage4-d.json'],
  ['stage4-e','04E 鼻部截面校准','stage4-e.json'],
  ['stage4-f','04F 额头布线精简','stage4-f.json'],
  ['stage4-g','04G 颅顶与鼻根校准','stage4-g.json'],
  ['stage4-h','04H 鼻部与面颊校准','stage4-h.json'],
  ['stage5-a','05A 眼眶基础布线','stage5-a.json'],
  ['stage5-b','05B 口部基础布线','stage5-b.json']
 ] as const;
 const params=new URLSearchParams(location.search);
 const requested=params.get('model');
 const handVersions=[['hand-h01','H01 — 掌部基础体块','hand-h01.json'],['hand-h02','H02 — 四指指根布线','hand-h02.json'],['hand-h03','H03 — 四指生长','hand-h03.json'],['hand-h04','H04 — 拇指与虎口','hand-h04.json'],['hand-h05','H05 — 手腕塑形','hand-h05.json'],['hand-h06','H06 — 四指关节环线','hand-h06.json'],['hand-h07','H07 — 综合校准与关节弯曲','hand-h07.json']] as const;
 const isHand=params.get('category')==='hand'||Boolean(requested?.startsWith('hand-'));
 const versions=isHand?handVersions:headVersions;
 const latest=versions[versions.length-1];
 const current=versions.find(v=>v[0]===requested)??latest;
 const style=document.createElement('style');style.textContent=`
 .topo-gallery-header{display:flex;align-items:center;gap:8px;padding:8px 12px;background:#17202a;flex:none;min-width:0;position:relative;z-index:2}
 .topo-gallery-title{white-space:nowrap;font-size:13px}
 .topo-gallery-versions{position:relative;min-width:0}
 .topo-gallery-versions summary{cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:260px;padding:7px 10px;background:#344455;border:1px solid #637584;border-radius:6px;list-style-position:inside}
 .topo-gallery-menu{position:absolute;top:calc(100% + 6px);left:0;width:min(280px,80vw);max-height:min(65vh,460px);overflow:auto;background:#202b36;border:1px solid #637584;border-radius:8px;padding:6px;box-shadow:0 12px 28px #0007}
 .topo-gallery-menu a{display:block;color:#b8d7e9;padding:9px 10px;text-decoration:none;border-radius:5px}
 .topo-gallery-menu a[aria-current=page]{background:#36536b;color:white}
 .topo-gallery-menu a:hover{background:#344455}
 .topo-gallery-action{display:inline-flex;align-items:center;white-space:nowrap;cursor:pointer;color:#d4e5ef;background:#263543;border:1px solid #526575;border-radius:5px;padding:7px 9px;text-decoration:none;font-size:12px}
 .topo-gallery-tools{display:flex;gap:6px;align-items:center;overflow-x:auto;flex:none;padding:7px 10px;background:#17202a;scrollbar-width:thin}
 .topo-gallery-tools button{flex:none;white-space:nowrap;cursor:pointer;font-size:12px}
 .topo-gallery-tools button[aria-pressed=true]{background:#456d87!important;border-color:#96c4e0!important}
 .topo-gallery-status{padding:4px 12px;color:#aab8c5;background:#17202a;font-size:11px;flex:none;white-space:nowrap;overflow-x:auto;scrollbar-width:thin}
 @media(max-width:600px){.topo-gallery-header{padding:7px;gap:6px}.topo-gallery-title{display:none}.topo-gallery-versions{flex:1}.topo-gallery-versions summary{max-width:none}.topo-gallery-action{padding:6px;font-size:11px}.topo-gallery-menu{max-height:58vh}}
 `;root.append(style);
 const bar=document.createElement('header');bar.className='topo-gallery-header';root.append(bar);
 const title=document.createElement('strong');title.className='topo-gallery-title';title.textContent='布线模型展览馆';bar.append(title);
 const category=document.createElement('select');category.className='topo-gallery-action';category.setAttribute('aria-label','训练分类');
 for(const [id,label] of [['head','头部建模训练'],['hand','手部建模训练']]){const option=document.createElement('option');option.value=id;option.textContent=label;category.append(option);}
 category.value=isHand?'hand':'head';category.onchange=()=>{location.search='?view=topology-exhibition&category='+category.value;};bar.append(category);
 const versionsPanel=document.createElement('details');versionsPanel.className='topo-gallery-versions';bar.append(versionsPanel);
 const summary=document.createElement('summary');summary.textContent=current[1]+' · 版本';versionsPanel.append(summary);
 const menu=document.createElement('nav');menu.className='topo-gallery-menu';menu.setAttribute('aria-label','历史模型版本');versionsPanel.append(menu);
 for(const [id,label] of [...versions].reverse()){
  const a=document.createElement('a');a.href='?view=topology-exhibition&category='+(isHand?'hand':'head')+'&model='+id;a.textContent=label+(id===latest[0]?' · 最新':'');if(id===current[0])a.setAttribute('aria-current','page');menu.append(a);
 }
 root.addEventListener('pointerdown',e=>{if(versionsPanel.open&&!versionsPanel.contains(e.target as Node))versionsPanel.open=false});
 root.addEventListener('keydown',e=>{if(e.key==='Escape'&&versionsPanel.open){versionsPanel.open=false;summary.focus()}});
 const spacer=document.createElement('span');spacer.style.flex='1';bar.append(spacer);
 const file=document.createElement('input');file.type='file';file.accept='.json,application/json';file.setAttribute('aria-label','导入控制网格');file.style.cssText='position:absolute;width:1px;height:1px;opacity:0;pointer-events:none';bar.append(file);
 const importButton=document.createElement('button');importButton.className='topo-gallery-action';importButton.textContent='导入 JSON';importButton.onclick=()=>file.click();bar.append(importButton);
 const back=document.createElement('a');back.href='./';back.textContent='返回';back.className='topo-gallery-action';bar.append(back);
 const canvasArea=document.createElement('div');canvasArea.style.cssText='flex:1;min-height:0;position:relative;touch-action:none;overflow:hidden';root.append(canvasArea);
 const controls=document.createElement('div');controls.className='topo-gallery-tools';controls.setAttribute('aria-label','模型观察工具');root.append(controls);
 const status=document.createElement('span');status.className='topo-gallery-status';status.setAttribute('role','status');root.append(status);
 const renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));canvasArea.append(renderer.domElement);
 renderer.domElement.style.cssText='display:block;width:100%;height:100%;touch-action:none';
 const scene=new T.Scene();scene.background=new T.Color(0x30353b);
 const camera=new T.PerspectiveCamera(38,1,.01,1000);const orbit=new OrbitControls(camera,renderer.domElement);orbit.enableDamping=true;
 scene.add(new T.HemisphereLight(0xffffff,0x667788,2));const light=new T.DirectionalLight(0xffffff,2.2);light.position.set(3,5,4);scene.add(light);
 const fillLight=new T.DirectionalLight(0xffffff,0);fillLight.position.set(-3,5,4);scene.add(fillLight);
 const group=new T.Group();scene.add(group);
 let symmetricLight=false,mirrorEnabled=!isHand,lastMesh:Cage|null=null;
 let lines:T.LineSegments|null=null,points:T.Points|null=null,distance=5,wire=true,verticesVisible=true;
 const center=new T.Vector3();
 function view(x:number,y:number,z:number){camera.up.set(0,1,0);camera.position.copy(center).add(new T.Vector3(x,y,z).normalize().multiplyScalar(distance));orbit.target.copy(center);orbit.update();}
 function button(label:string,action:()=>void){const b=document.createElement('button');b.textContent=label;b.style.cssText='padding:6px 10px;background:#344455;color:white;border:1px solid #667687;border-radius:5px';b.onclick=action;controls.append(b);return b;}
 for(const [label,x,y,z] of [['正面',0,0,1],['侧面',1,0,0],['背面',0,0,-1],['俯视',0,1,.0001],['仰视',0,-1,.0001],['3/4',1,.6,1.4]] as const)button(label,()=>view(x,y,z));
 const wireButton=button('切换布线',()=>{wire=!wire;if(lines)lines.visible=wire;wireButton.setAttribute('aria-pressed',String(wire));});wireButton.setAttribute('aria-pressed','true');
 const pointButton=button('切换顶点',()=>{verticesVisible=!verticesVisible;if(points)points.visible=verticesVisible;pointButton.setAttribute('aria-pressed',String(verticesVisible));});pointButton.setAttribute('aria-pressed','true');
 const lightButton=button('对称光照',()=>{symmetricLight=!symmetricLight;light.intensity=symmetricLight?1.1:2.2;fillLight.intensity=symmetricLight?1.1:0;lightButton.setAttribute('aria-pressed',String(symmetricLight));});lightButton.setAttribute('aria-pressed','false');
 const mirrorButton=button('镜像三角化',()=>{mirrorEnabled=!mirrorEnabled;mirrorButton.setAttribute('aria-pressed',String(mirrorEnabled));if(lastMesh){const p=camera.position.clone(),target=orbit.target.clone();show(lastMesh);camera.position.copy(p);orbit.target.copy(target);orbit.update();}});mirrorButton.setAttribute('aria-pressed',String(mirrorEnabled));
 function show(raw:unknown){
  const d=raw as Cage;
  if(!d||!Array.isArray(d.vertices)||!Array.isArray(d.faces)||!d.vertices.length||d.vertices.length>5000||!d.faces.length||d.faces.length>10000||d.vertices.some(v=>!Array.isArray(v)||v.length!==3||v.some(n=>typeof n!=='number'||!Number.isFinite(n)||Math.abs(n)>1e6))||d.faces.some(f=>!Array.isArray(f)||f.length<3||f.length>64||f.some(i=>!Number.isInteger(i)||i<0||i>=d.vertices.length)))throw Error('控制网格格式无效');
  const positions=d.vertices.flat(),perFace:number[][]=[],edge=new Map<string,number[]>();
  for(const f of d.faces){
   const faceTriangles:number[]=[];
   // Project polygon onto its dominant plane for triangulation, preserving face order.
   const n=new T.Vector3();for(let i=0;i<f.length;i++){const a=new T.Vector3(...d.vertices[f[i]] as [number,number,number]),b=new T.Vector3(...d.vertices[f[(i+1)%f.length]] as [number,number,number]);n.add(a.clone().cross(b));}
   const axis=Math.abs(n.x)>=Math.abs(n.y)&&Math.abs(n.x)>=Math.abs(n.z)?0:Math.abs(n.y)>=Math.abs(n.z)?1:2;
   const contour=f.map(i=>{const v=d.vertices[i];return new T.Vector2(v[(axis+1)%3],v[(axis+2)%3]);});
   for(const t of T.ShapeUtils.triangulateShape(contour,[])){const ids=t.map(i=>f[i]);const a=new T.Vector3(...d.vertices[ids[0]] as [number,number,number]),b=new T.Vector3(...d.vertices[ids[1]] as [number,number,number]),c=new T.Vector3(...d.vertices[ids[2]] as [number,number,number]);if(b.sub(a).cross(c.sub(a)).dot(n)<0)ids.reverse();faceTriangles.push(...ids);}
   perFace.push(faceTriangles);
   f.forEach((a,i)=>{const b=f[(i+1)%f.length];edge.set(a<b?a+':'+b:b+':'+a,[a,b]);});
  }
  const {indices:tri,report}=mirrorTrianglesX(d.vertices,d.faces,perFace,mirrorEnabled);
  if(!tri.length)throw Error('无法三角化');
  group.traverse(o=>{if(o instanceof T.Mesh||o instanceof T.LineSegments||o instanceof T.Points){o.geometry.dispose();(o.material as T.Material).dispose();}});group.clear();
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setIndex(tri);geo.computeVertexNormals();
  group.add(new T.Mesh(geo,new T.MeshStandardMaterial({color:0xbfc4c9,flatShading:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1})));
  const eg=new T.BufferGeometry();eg.setAttribute('position',new T.Float32BufferAttribute([...edge.values()].flatMap(([a,b])=>[...d.vertices[a],...d.vertices[b]]),3));lines=new T.LineSegments(eg,new T.LineBasicMaterial({color:0xffab57}));lines.visible=wire;group.add(lines);
  const pg=new T.BufferGeometry();pg.setAttribute('position',new T.Float32BufferAttribute(positions,3));points=new T.Points(pg,new T.PointsMaterial({color:0x62caff,size:4,sizeAttenuation:false}));points.visible=verticesVisible;group.add(points);
  const box=new T.Box3().setFromObject(group);box.getCenter(center);distance=Math.max(box.getSize(new T.Vector3()).length()*1.7,.1);camera.far=Math.max(distance*20,100);camera.near=Math.max(distance/10000,.0001);camera.updateProjectionMatrix();view(1,.6,1.4);
  lastMesh=d;
  status.textContent=d.vertices.length+' 顶点 / '+edge.size+' 边 / '+d.faces.length+' 控制面 / '+tri.length/3+' 三角面 · '+(report.unmatchedTriangles===null?'非完整对称网格':('镜像缺失 '+report.unmatchedTriangles+' 面'));
 }
 const error=(e:unknown)=>{status.textContent='加载失败：'+String(e);};
 file.onchange=async()=>{try{const f=file.files?.[0];if(f){if(f.size>10*1024*1024)throw Error('文件超过10MB');show(JSON.parse(await f.text()));summary.textContent='导入模型 · 版本';menu.querySelector('[aria-current]')?.removeAttribute('aria-current');}}catch(e){error(e);}finally{file.value='';}};
 const resize=()=>{const w=canvasArea.clientWidth,h=Math.max(canvasArea.clientHeight,1);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();};new ResizeObserver(resize).observe(canvasArea);resize();view(1,.6,1.4);
 renderer.setAnimationLoop(()=>{orbit.update();renderer.render(scene,camera);});
 const hash=new URLSearchParams(location.hash.slice(1));const payload=hash.get('mesh');
 if(payload){try{if(payload.length>1000000)throw Error('链接太长，请使用 JSON 导入');show(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(payload),c=>c.charCodeAt(0)))));}catch(e){error(e);}}
 else if(!requested||versions.some(v=>v[0]===requested)){fetch(import.meta.env.BASE_URL+'exhibits/'+current[2]).then(r=>{if(!r.ok)throw Error('模型未找到');return r.json();}).then(show).catch(error);}
 else status.textContent='模型版本不存在，请从版本列表选择或导入 JSON';
 if(payload){summary.textContent='链接导入模型 · 版本';menu.querySelector('[aria-current]')?.removeAttribute('aria-current');}
}
