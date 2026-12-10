export type ProjectSort = 'recent' | 'oldest' | 'name';

export function normalizeProjectName(value:string):string {
  const name=value.replace(/[\u0000-\u001F\u007F]/g,' ').trim().replace(/\s+/g,' ');
  if(!name)throw new Error('Project name cannot be empty.');
  if(name.length>100)throw new Error('Project names must be 100 characters or fewer.');
  return name;
}

export function sortProjects<T extends {name:string;updatedAt:string}>(projects:T[],sort:ProjectSort):T[] {
  return [...projects].sort((a,b)=>{
    if(sort==='name')return a.name.localeCompare(b.name,undefined,{sensitivity:'base'});
    const aTime=Date.parse(a.updatedAt),bTime=Date.parse(b.updatedAt);
    const byDate=(Number.isFinite(aTime)?aTime:0)-(Number.isFinite(bTime)?bTime:0);
    return sort==='oldest'?byDate:-byDate;
  });
}

export function clampInspectorWidth(value:number):number {
  if(!Number.isFinite(value))return 280;
  return Math.round(Math.max(220,Math.min(420,value)));
}

export function reorderById<T extends {id:string}>(items:T[],fromId:string,toId:string):T[] {
  const next=[...items];
  const from=next.findIndex(item=>item.id===fromId);
  const to=next.findIndex(item=>item.id===toId);
  if(from<0||to<0||from===to)return next;
  const [moved]=next.splice(from,1);
  next.splice(to,0,moved);
  return next;
}

export function parsePinnedProjects(raw:string|null):string[] {
  try {
    const parsed:unknown=JSON.parse(raw??'[]');
    if(!Array.isArray(parsed))return [];
    return [...new Set(parsed.filter((id):id is string=>typeof id==='string'&&id.length>0))];
  } catch {
    return [];
  }
}
