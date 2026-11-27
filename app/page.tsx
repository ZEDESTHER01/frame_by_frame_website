 "use client";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";

const shots = [
  { id:"extreme-long-shot", name:"Extreme Long Shot", short:"ELS", note:"The subject appears small within a vast environment." },
  { id:"long-shot", name:"Long Shot", short:"LS", note:"The full subject is visible, with room to understand the setting." },
  { id:"medium-long-shot", name:"Medium Long Shot", short:"MLS", note:"Frames the subject from around the knees upward." },
  { id:"medium-close-up", name:"Medium Close-Up", short:"MCU", note:"Frames the subject from the chest or shoulders upward." },
  { id:"close-up", name:"Close-Up", short:"CU", note:"Emphasizes the face or an important detail." },
  { id:"extreme-close-up", name:"Extreme Close-Up", short:"ECU", note:"Shows a very tight detail, such as an eye or small object." }
];
type Photo = { id:string; shot_id:string; slot:number; title:string|null; image_url:string };
export default function Home() {
  const [photos,setPhotos] = useState<Photo[]>([]);
  const [active,setActive] = useState("all");
  const [viewer,setViewer] = useState<Photo|null>(null);
  const [user,setUser] = useState<any>(null);
  const [adminOpen,setAdminOpen] = useState(false);
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [status,setStatus] = useState("");
  const [busy,setBusy] = useState(false);
  const isAdmin = !!user;

  async function loadPhotos() {
    const { data } = await supabase.from("gallery_photos").select("*").order("shot_id").order("slot");
    setPhotos((data || []) as Photo[]);
  }
  useEffect(() => {
    supabase.auth.getUser().then(({data}) => setUser(data.user));
    const { data: listener } = supabase.auth.onAuthStateChange((_event,session) => setUser(session?.user ?? null));
    loadPhotos();
    return () => listener.subscription.unsubscribe();
  }, []);

  const shown = useMemo(() => active==="all" ? shots : shots.filter(s=>s.id===active),[active]);
  async function signIn(e:React.FormEvent) {
    e.preventDefault(); setBusy(true); setStatus("");
    const {error} = await supabase.auth.signInWithPassword({email,password});
    setStatus(error ? error.message : "Signed in. Admin upload tools are now unlocked.");
    setBusy(false);
  }
  async function upload(file:File, shotId:string, slot:number) {
    if (!isAdmin) return;
    setBusy(true); setStatus("");
    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${shotId}/${slot}-${crypto.randomUUID()}.${ext}`;
    const {error:upErr} = await supabase.storage.from("mil-gallery").upload(path,file,{upsert:true,contentType:file.type});
    if (upErr) { setStatus(upErr.message); setBusy(false); return; }
    const {data:pub} = supabase.storage.from("mil-gallery").getPublicUrl(path);
    const {error:dbErr} = await supabase.from("gallery_photos").upsert(
      {shot_id:shotId,slot,title:file.name,image_url:pub.publicUrl},{onConflict:"shot_id,slot"}
    );
    setStatus(dbErr ? dbErr.message : "Frame updated successfully.");
    await loadPhotos(); setBusy(false);
  }
  async function remove(photo:Photo) {
    if (!isAdmin || !confirm("Remove this photo from the gallery?")) return;
    const path = photo.image_url.split("/mil-gallery/")[1];
    if(path) await supabase.storage.from("mil-gallery").remove([decodeURIComponent(path)]);
    await supabase.from("gallery_photos").delete().eq("id",photo.id);
    await loadPhotos();
  }
  async function logout() { await supabase.auth.signOut(); setStatus("Signed out."); }
  return <main>
    <header className="topbar"><a className="brand" href="#">F<span>/</span>F</a><nav><a href="#gallery">THE GALLERY</a><a href="#about">ABOUT THE TASK</a></nav><button className="adminBtn" onClick={()=>setAdminOpen(!adminOpen)}>{isAdmin?"ADMIN MODE":"OWNER LOGIN"} <span>↗</span></button></header>
    <section className="hero">
      <div className="heroShade"></div><div className="heroContent">
        <p className="eyebrow"><span className="goldLine"></span> MEDIA & INFORMATION LITERACY · PERFORMANCE TASK</p>
        <h1>FRAME<br/><i>BY</i> FRAME<span className="period">.</span></h1>
        <p className="heroSub">SIX WAYS TO SEE A STORY.</p>
        <a className="explore" href="#gallery">EXPLORE THE COLLECTION <span>↓</span></a>
      </div>
      <div className="heroMeta"><span>VISUAL STORYTELLING / 001</span><span>CREATED BY LUKE DEL ROSARIO</span></div>
      <div className="vertical">A STUDY IN CAMERA SHOTS</div>
    </section>
    {adminOpen && <section className="adminPanel">
      {isAdmin ? <div className="adminInner"><div><p className="eyebrow">PRIVATE ACCESS GRANTED</p><h2>Welcome back, director.</h2><p>Choose any frame below to replace its image.</p></div><button className="outlineBtn" onClick={logout}>SIGN OUT</button></div> :
      <form className="loginForm" onSubmit={signIn}><div><p className="eyebrow">RESTRICTED AREA</p><h2>Owner sign in</h2><p>Only the site owner can add or remove photographs.</p></div><input type="email" placeholder="Owner email" value={email} onChange={e=>setEmail(e.target.value)} required/><input type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} required/><button className="goldBtn" disabled={busy}>{busy?"PLEASE WAIT":"UNLOCK GALLERY"}</button></form>}
      {status && <p className="status">{status}</p>}
    </section>}
    <section id="gallery" className="gallerySection">
      <div className="sectionHead"><div><p className="eyebrow">THE SHOT LIST / 01—06</p><h2>Choose your <i>frame.</i></h2></div><p className="sectionIntro">Every distance tells a different story.<br/>Explore six essential camera shots.</p></div>
      <div className="filters"><button className={active==="all"?"selected":""} onClick={()=>setActive("all")}>ALL SHOTS <span>12 FRAMES</span></button>{shots.map(s=><button key={s.id} className={active===s.id?"selected":""} onClick={()=>setActive(s.id)}>{s.short}</button>)}</div>
      <div className="shotList">{shown.map((shot,index)=><article className="shot" key={shot.id}>
        <div className="shotHeading"><span className="shotNo">0{shots.findIndex(s=>s.id===shot.id)+1}</span><div><h3>{shot.name}</h3><p>{shot.note}</p></div><span className="frameCount">02 FRAMES</span></div>
        <div className="frames">{[1,2].map(slot=>{const photo=photos.find(p=>p.shot_id===shot.id&&p.slot===slot);return <div className="frame" key={slot}>
          {photo ? <><button className="photoButton" onClick={()=>setViewer(photo)}><img src={photo.image_url} alt={photo.title||shot.name}/><span className="viewLabel">VIEW FRAME ↗</span></button>{isAdmin&&<button className="removeBtn" onClick={()=>remove(photo)}>REMOVE ×</button>}</> :
          <div className="emptyFrame"><span className="crosshair">＋</span><span className="frameLabel">FRAME 0{slot}</span><span className="emptyText">{isAdmin?"UPLOAD YOUR IMAGE":"AWAITING IMAGE"}</span>{isAdmin&&<label className="uploadBtn">{busy?"PLEASE WAIT":"＋ ADD PHOTO"}<input type="file" accept="image/*" disabled={busy} onChange={e=>{const f=e.target.files?.[0];if(f)upload(f,shot.id,slot);e.currentTarget.value="";}}/></label>}</div>}
          <div className="frameCaption"><span>FRAME 0{slot}</span><span>{shot.short} / {String(slot).padStart(2,"0")}</span></div>
        </div>})}</div>
      </article>)}</div>
      <p className="galleryFoot">END OF REEL <span>✳</span> 06 SHOT TYPES / 12 IMAGE FRAMES</p>
    </section>
    <section id="about" className="aboutSection"><div className="aboutMark">MIL<span>✳</span></div><div><p className="eyebrow">THE PURPOSE / ABOUT THIS PROJECT</p><h2>Learning to see<br/><i>with intention.</i></h2><p className="aboutText">This website is created for a Media and Information Literacy (MIL) performance task. It presents six types of camera shots and demonstrates how framing and distance influence the way a visual story is communicated.</p><p className="creator">CREATED BY <strong>LUKE DEL ROSARIO</strong></p></div></section>
    <footer><a className="brand" href="#">F<span>/</span>F</a><span>FRAME BY FRAME · MIL PERFORMANCE TASK</span><span>© 2026 LUKE DEL ROSARIO</span></footer>
    {viewer&&<div className="lightbox" onClick={()=>setViewer(null)}><button className="closeViewer" onClick={()=>setViewer(null)}>×</button><img src={viewer.image_url} alt={viewer.title||"Gallery image"}/><p>{shots.find(s=>s.id===viewer.shot_id)?.name} / FRAME 0{viewer.slot}</p></div>}
  </main>;
}