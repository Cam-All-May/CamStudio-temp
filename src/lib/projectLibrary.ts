export type ProjectSort = 'recent' | 'oldest' | 'name';

export function normalizeProjectName(value:string):string {
  const name=value.trim().replace(/\s+/g,' ');
  if(!name)throw new Error('Project name cannot be empty.');
  if(name.length>100)throw new Error('Project names must be 100 characters or fewer.');
  return name;
}

export function sortProjects<T extends {name:string;updatedAt:string}>(projects:T[],sort:ProjectSort):T[] {
  return [...projects].sort((a,b)=>{
    if(sort==='name')return a.name.localeCompare(b.name,undefined,{sensitivity:'base'});
    const byDate=a.updatedAt.localeCompare(b.updatedAt);
    return sort==='oldest'?byDate:-byDate;
  });
}

export function clampInspectorWidth(value:number):number {
  if(!Number.isFinite(value))return 280;
  return Math.round(Math.max(220,Math.min(420,value)));
}
