import { useEffect,useMemo,useRef,useState, type CSSProperties } from 'react';
import { createRoot } from 'react-dom/client';
import { catalog,families,fold,formatId,image,readStats,types,type Entry,type Stat } from './model';
import './style.css';
const collectionList=[['all','Pokédex'],['eevee','Eevee y evoluciones'],['selección','Mi selección del curso'],['felinos','Inspiración felina'],['favorites','Favoritos']] as const;
type Collection=typeof collectionList[number][0];
const pageSize=12;
const favoritesKey='sonia-pokeapi-new-favorites';
function readFavorites():number[]{
  try{const x:unknown=JSON.parse(localStorage.getItem(favoritesKey)??'[]');return Array.isArray(x)?[...new Set(x.filter((n):n is number=>typeof n==='number'&&Number.isInteger(n)&&n>0))]:[]}catch{return []}
}
function PokemonImage({e,large=false}:{e:Entry;large?:boolean}){
  const [failed,setFailed]=useState(false);
  return failed?<span className="image-placeholder" aria-hidden="true">◈</span>:<img src={image(e.id,large)} alt="" loading={large?'eager':'lazy'} decoding="async" onError={()=>setFailed(true)}/>;
}
function Chips({e}:{e:Entry}){return <div className="chips">{e.types.map(t=><span key={t} style={{'--chip':types[t]?.[1]??'#ece6d8'} as CSSProperties}>{types[t]?.[0]??t}</span>)}</div>}
function Detail({entry,onClose}:{entry:Entry;onClose:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null);
  const [stats,setStats]=useState<Stat[]|null>(null);
  const [error,setError]=useState(false);
  const [attempt,setAttempt]=useState(0);
  useEffect(()=>{
    const d=dialog.current;if(!d)return;
    d.showModal();return ()=>{if(d.open)d.close()};
  },[]);
  useEffect(()=>{
    let active=true;
    readStats(entry.id).then(values=>{if(active)setStats(values)},()=>{if(active)setError(true)});
    return ()=>{active=false};
  },[entry.id,attempt]);
  return <dialog ref={dialog} onCancel={e=>{e.preventDefault();onClose()}} aria-labelledby="detail-title">
    <div className="detail-top"><span className="eyebrow">Ficha #{formatId(entry.id)}</span><button className="subtle" onClick={onClose}>Cerrar</button></div>
    <div className="detail-hero" style={{'--tint':types[entry.types[0]??'normal']?.[1]??'#ece6d8'} as CSSProperties}>
      <PokemonImage key={entry.id} e={entry} large/><div><h2 id="detail-title">{entry.name}</h2><Chips e={entry}/><dl className="measure"><div><dt>Altura</dt><dd>{(entry.height/10).toLocaleString('es')} m</dd></div><div><dt>Peso</dt><dd>{(entry.weight/10).toLocaleString('es')} kg</dd></div></dl></div>
    </div>
    <section className="base-stats" aria-label="Estadísticas base"><h3>Estadísticas base</h3>
      {error?<div className="detail-error" role="status"><p>No se pudo consultar PokéAPI. Los datos básicos de arriba siguen disponibles.</p><button className="subtle" onClick={()=>{setError(false);setAttempt(n=>n+1)}}>Reintentar</button></div>:stats?<><ul>{stats.map(s=><li key={s.name}><span>{s.name}</span><meter min={0} max={Math.max(255,s.value)} value={s.value} aria-label={s.name}/><strong>{s.value}</strong></li>)}</ul><p className="source">Estadísticas obtenidas de PokéAPI.</p></>:<p role="status">Consultando PokéAPI…</p>}
    </section>
  </dialog>
}
function App(){
 const [query,setQuery]=useState('');
 const [type,setType]=useState('all');
 const [collection,setCollection]=useState<Collection>('all');
 const [favorites,setFavorites]=useState<number[]>(readFavorites);
 const [page,setPage]=useState(1);
 const [chosen,setChosen]=useState<Entry|null>(null);
 const trigger=useRef<HTMLElement|null>(null);
 const needle=fold(query).replace(/^#/,'');
 const numeric=/^\d+$/.test(needle);
 const matches=useMemo(()=>catalog.filter(e=>{
   const set=families[collection];
   if(collection==='favorites'&&!favorites.includes(e.id))return false;
   if(set&&!set.has(e.id))return false;
   if(type!=='all'&&!e.types.includes(type))return false;
   return !needle||(numeric?Number(needle)===e.id:fold(e.name).includes(needle)||fold(e.slug).includes(needle));
 }),[collection,favorites,type,needle,numeric]);
 const maxPage=Math.max(1,Math.ceil(matches.length/pageSize)); const actualPage=Math.min(page,maxPage);
 const batch=matches.slice((actualPage-1)*pageSize,actualPage*pageSize);
 function toggle(id:number){setFavorites(old=>{const next=old.includes(id)?old.filter(x=>x!==id):[...old,id];try{localStorage.setItem(favoritesKey,JSON.stringify(next))}catch{}return next})}
 function reset(){setQuery('');setType('all');setCollection('all');setPage(1)}
 function close(){setChosen(null);requestAnimationFrame(()=>trigger.current?.focus())}
 const hero=catalog.find(e=>e.id===133);

 return <>
  <header className="hero"><div className="wrap">
    <nav className="top" aria-label="Enlaces de la aplicación"><span className="brand"><i aria-hidden="true"/> PokeAPI new version</span><div><a href="https://github.com/soniam08/pokeapiv2">Versión original</a></div></nav>
    <div className="hero-grid"><div><p className="eyebrow">De la primera Pokédex a hoy</p><h1>Tu próxima<br/><em>evolución.</em></h1><p className="lede">Explora el catálogo, recupera las colecciones del proyecto original y guarda tus Pokémon favoritos.</p><a className="hero-button" href="#catalogo">Explorar la Pokédex</a></div>
    <div className="hero-specimen" aria-hidden="true"><div className="orbit o1"/><div className="orbit o2"/>{hero&&<PokemonImage e={hero} large/>}<span className="spec-id">N.º 133 · Eevee</span></div></div>
  </div></header>
  <main className="wrap library" id="catalogo">
    <div className="section-heading"><div><p className="eyebrow">Tu colección digital</p><h2>Pokédex</h2></div><p>Busca por nombre o número, o combina la búsqueda con un tipo.</p></div>
    <div className="filters"><label>Buscar Pokémon<input type="search" value={query} placeholder="Ej. Pikachu o #025" onChange={e=>{setQuery(e.currentTarget.value);setPage(1)}}/></label><label>Tipo<select value={type} onChange={e=>{setType(e.currentTarget.value);setPage(1)}}><option value="all">Todos los tipos</option>{Object.entries(types).sort((a,b)=>a[1][0].localeCompare(b[1][0],'es')).map(([id,[label]])=><option key={id} value={id}>{label}</option>)}</select></label></div>
    <div className="collection-tabs" role="group" aria-label="Colecciones">{collectionList.map(([id,label])=><button type="button" key={id} aria-pressed={collection===id} onClick={()=>{setCollection(id);setPage(1)}}>{label}{id==='favorites'&&favorites.length>0&&<span className="fav-count"> {favorites.length}</span>}</button>)}</div>
    <p className="count" role="status">{matches.length.toLocaleString('es')} {matches.length===1?'resultado':'resultados'} {matches.length>pageSize&&'· Página '+actualPage+' de '+maxPage}</p>
    {batch.length===0?<div className="empty"><h3>{collection==='favorites'&&favorites.length===0?'Todavía no tienes favoritos':'No hay coincidencias'}</h3><p>{collection==='favorites'&&favorites.length===0?'Pulsa el corazón de una tarjeta para guardarla.':'Prueba otro nombre o quita el filtro de tipo.'}</p><button className="subtle" onClick={reset}>Ver todos los Pokémon</button></div>:<ul className="dex-grid">{batch.map(e=>{
      const liked=favorites.includes(e.id);
      return <li className="pokemon-card" key={e.id} style={{'--tint':types[e.types[0]??'normal']?.[1]??'#ece6d8'} as CSSProperties}>
        <button className="favorite" type="button" aria-label={'Favorito: '+e.name} aria-pressed={liked} onClick={()=>toggle(e.id)}>{liked?'♥':'♡'}</button>
        <button type="button" className="card-link" onClick={event=>{trigger.current=event.currentTarget;setChosen(e)}} aria-label={'Ver ficha de '+e.name}>
          <div className="card-picture"><span>#{formatId(e.id)}</span><PokemonImage e={e}/></div>
          <div className="card-caption"><h3>{e.name}</h3><Chips e={e}/></div>
        </button>
      </li>
    })}</ul>}
    {maxPage>1&&<nav className="pagination" aria-label="Páginas del catálogo"><button className="subtle" disabled={actualPage<=1} onClick={()=>setPage(actualPage-1)}>Anterior</button><span>{actualPage} / {maxPage}</span><button className="subtle" disabled={actualPage>=maxPage} onClick={()=>setPage(actualPage+1)}>Siguiente</button></nav>}
  </main>
  <footer className="wrap">Proyecto educativo de Sonia Martínez. Datos e imágenes del catálogo mediante <a href="https://pokeapi.co/">PokéAPI</a>. Pokémon pertenece a sus respectivos titulares.</footer>
  {chosen&&<Detail key={chosen.id} entry={chosen} onClose={close}/>}
 </>
}
const root=document.getElementById('root');
if(root)createRoot(root).render(<App/>);
