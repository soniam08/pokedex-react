import raw from './catalog.json';
export type Entry = { id: number; slug: string; name: string; types: string[]; height: number; weight: number };
export const catalog: Entry[] = (raw as [number,string,string,string[],number,number][]).map(([id,slug,name,types,height,weight])=>({id,slug,name,types,height,weight}));
export const types: Record<string,[label:string,color:string]> = {
 normal:['Normal','#ece6d8'], fire:['Fuego','#ffddcd'], water:['Agua','#d8eaf9'], electric:['Eléctrico','#f8eab9'], grass:['Planta','#dcead4'],
 ice:['Hielo','#dbeff0'], fighting:['Lucha','#f4dacb'], poison:['Veneno','#eadcf1'], ground:['Tierra','#eddfc5'], flying:['Volador','#e3e7f6'],
 psychic:['Psíquico','#f4dce9'], bug:['Bicho','#e6ebc6'], rock:['Roca','#eae1ca'], ghost:['Fantasma','#e4ddf6'],
 dragon:['Dragón','#e6dff5'], dark:['Siniestro','#e2dde4'], steel:['Acero','#dfe7ea'], fairy:['Hada','#f6e1ea']
};
export const families: Record<string,Set<number>> = {
  eevee:new Set([133,134,135,136,196,197,470,471,700]),
  selección:new Set([175,37,182,417,298]),
  felinos:new Set([52,53,677,678,431,432,509,510,725,726,727,403,404,405,807,903,243,791])
};
export const fold=(s:string)=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().replace(/[-_ ]+/g,' ');
export const formatId=(id:number)=>String(id).padStart(3,'0');
export const image=(id:number,large=false)=>'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/'+(large?'other/official-artwork/':'')+id+'.png';
export type Stat={name:string;value:number};
const statNames:Record<string,string>={hp:'PS',attack:'Ataque',defense:'Defensa','special-attack':'Ataque esp.','special-defense':'Defensa esp.',speed:'Velocidad'};
const cache=new Map<number,Stat[]>();
export async function readStats(id:number):Promise<Stat[]> {
  const saved=cache.get(id);if(saved)return saved;
  const r=await fetch('https://pokeapi.co/api/v2/pokemon/'+id+'/',{signal:AbortSignal.timeout(8500)});
  if(!r.ok)throw Error('No se pudo consultar la ficha.');
  const payload:unknown=await r.json();if(!payload||typeof payload!=='object'||!('stats' in payload)||!Array.isArray(payload.stats))throw Error('Respuesta inesperada.');
  const stats:Stat[]=[];
  for(const entry of payload.stats){
    if(!entry||typeof entry.base_stat!=='number'||!Number.isFinite(entry.base_stat)||entry.base_stat<0||typeof entry.stat?.name!=='string')continue;
    const name=statNames[entry.stat.name];if(name)stats.push({name,value:entry.base_stat});
  }
  if(!stats.length)throw Error('La ficha no trae estadísticas.');
  cache.set(id,stats);return stats;
}
