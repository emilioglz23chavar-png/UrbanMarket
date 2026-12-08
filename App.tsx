import { useEffect, useMemo, useState } from "react";
import { ShoppingBag, Search, Plus, Minus, Trash2, X, ArrowRight, CheckCircle2, Menu, SlidersHorizontal } from "lucide-react";

type Product = {id:number;nombre:string;categoria:string;precio:number;stock:number;imagen:string;descripcion:string};
type CartLine = {product:Product;quantity:number};
const API = "http://localhost:4000/api";
const money = (n:number) => n.toLocaleString("es-MX",{style:"currency",currency:"MXN"});
const categories = ["Todas","Playeras","Pantalones","Sudaderas","Tenis","Accesorios"];

export default function App() {
  const [products,setProducts] = useState<Product[]>([]);
  const [cart,setCart] = useState<CartLine[]>([]);
  const [query,setQuery] = useState("");
  const [category,setCategory] = useState("Todas");
  const [sort,setSort] = useState("featured");
  const [cartOpen,setCartOpen] = useState(false);
  const [checkout,setCheckout] = useState(false);
  const [payment,setPayment] = useState("tarjeta");
  const [notice,setNotice] = useState("");
  const [loading,setLoading] = useState(true);

  useEffect(()=>{ const params = new URLSearchParams(); if(query)params.set("q",query); if(category!=="Todas")params.set("categoria",category);
    setLoading(true); fetch(`${API}/products?${params}`).then(r=>r.json()).then(setProducts).catch(()=>setNotice("No se pudo conectar con el servidor. Inicia el backend en el puerto 4000.")).finally(()=>setLoading(false));
  },[query,category]);

  const sorted = useMemo(()=>[...products].sort((a,b)=>sort==="low"?a.precio-b.precio:sort==="high"?b.precio-a.precio:0),[products,sort]);
  const count = cart.reduce((s,l)=>s+l.quantity,0);
  const subtotal = cart.reduce((s,l)=>s+l.product.precio*l.quantity,0);
  const shipping = cart.length===0 || subtotal>=1200 ? 0 : 99;
  const total = subtotal+shipping;

  function add(product:Product) {
    setCart(old=>{const found=old.find(l=>l.product.id===product.id); if(found)return old.map(l=>l.product.id===product.id?{...l,quantity:Math.min(l.quantity+1,product.stock)}:l); return [...old,{product,quantity:1}];});
    setNotice("Producto agregado al carrito");
  }
  function change(id:number,delta:number) { setCart(old=>old.map(l=>l.product.id===id?{...l,quantity:Math.max(1,Math.min(l.quantity+delta,l.product.stock))}:l)); }
  function remove(id:number) { setCart(old=>old.filter(l=>l.product.id!==id)); }
  async function buy() {
    try {
      const response=await fetch(`${API}/orders`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({items:cart.map(l=>({productoId:l.product.id,cantidad:l.quantity})),metodoPago:payment})});
      const data=await response.json(); if(!response.ok)throw new Error(data.error||"No se pudo generar la orden");
      setNotice(`¡Compra exitosa! Orden #${data.id} · ${money(data.total)}`); setCart([]); setCheckout(false); setCartOpen(false);
      const refresh=await fetch(`${API}/products`); setProducts(await refresh.json());
    } catch(e) { setNotice((e as Error).message); }
  }

  return <div className="app">
    <div className="announcement">ENVÍO GRATIS EN COMPRAS MAYORES A $1,200 MXN</div>
    <header className="header">
      <button className="icon-btn mobile-menu" aria-label="Menú"><Menu/></button>
      <a className="logo" href="#"><span>URBAN</span>MARKET<span className="logo-dot">.</span></a>
      <nav><a href="#catalogo">NOVEDADES</a><a href="#catalogo">ROPA</a><a href="#catalogo">SNEAKERS</a><a href="#about">NOSOTROS</a></nav>
      <button className="cart-trigger" onClick={()=>setCartOpen(true)}><ShoppingBag size={19}/> <span>BOLSA</span><b>{count}</b></button>
    </header>

    <main>
      <section className="hero">
        <div className="hero-copy"><p className="eyebrow">DROP 01 / 2026</p><h1>VISTE<br/><em>SIN REGLAS.</em></h1><p>Tu estilo. Tu calle. Tu identidad. Descubre piezas esenciales para moverte a tu manera.</p><a className="hero-cta" href="#catalogo">EXPLORAR COLECCIÓN <ArrowRight size={17}/></a></div>
        <div className="hero-image"><img src="https://images.unsplash.com/photo-1523398002811-999ca8dec234?w=1400" alt="Moda urbana streetwear"/><div className="hero-stamp">STREET<br/>CULTURE<br/>® 2026</div></div>
        <div className="hero-index">01 — 04</div>
      </section>

      <section className="ticker"><span>OWN YOUR STYLE ✳ STREETWEAR CULTURE ✳ OWN YOUR STYLE ✳ STREETWEAR CULTURE ✳</span></section>

      <section className="catalog section" id="catalogo">
        <div className="section-heading"><div><p className="eyebrow">SELECCIÓN URBANMARKET</p><h2>ENCUENTRA TU <em>FIT.</em></h2></div><span className="result-count">{products.length} PRODUCTOS</span></div>
        <div className="toolbar">
          <div className="searchbox"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar prendas, sneakers..."/></div>
          <div className="filters"><SlidersHorizontal size={16}/><select value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select><select value={sort} onChange={e=>setSort(e.target.value)}><option value="featured">Destacados</option><option value="low">Precio: menor a mayor</option><option value="high">Precio: mayor a menor</option></select></div>
        </div>
        {loading?<div className="empty">Cargando colección...</div>:<div className="product-grid">{sorted.map((p,i)=><article className="product-card" key={p.id}>
          <div className="product-photo"><img src={p.imagen} alt={p.nombre} loading="lazy"/><span className="product-tag">{i===0?"BEST SELLER":p.categoria.toUpperCase()}</span><button className="quick-add" onClick={()=>add(p)} aria-label={`Agregar ${p.nombre}`}><Plus/></button></div>
          <div className="product-meta"><div><p className="product-category">{p.categoria}</p><h3>{p.nombre}</h3></div><strong>{money(p.precio)}</strong></div><p className="stock">{p.stock>0?`${p.stock} disponibles`:"Agotado"}</p>
        </article>)}</div>}
        {!loading&&products.length===0&&<div className="empty">No encontramos productos. Prueba otra búsqueda.</div>}
      </section>

      <section className="manifesto" id="about"><p className="eyebrow">NO SEGUIR. DEFINIR.</p><h2>LA CALLE ES<br/><em>EL ESCENARIO.</em></h2><p>UrbanMarket reúne básicos, piezas statement y sneakers para expresar quién eres sin decir una palabra.</p></section>
    </main>

    <footer><a className="logo" href="#"><span>URBAN</span>MARKET<span className="logo-dot">.</span></a><p>© 2026 URBANMARKET — PROYECTO ACADÉMICO</p><span>HECHO PARA LA CALLE.</span></footer>

    {notice&&<div className="toast"><CheckCircle2 size={18}/>{notice}<button onClick={()=>setNotice("")}><X size={16}/></button></div>}
    {cartOpen&&<div className="overlay" onClick={()=>setCartOpen(false)}><aside className="drawer" onClick={e=>e.stopPropagation()}>
      <div className="drawer-head"><div><p className="eyebrow">TU SELECCIÓN</p><h2>MI BOLSA <span>({count})</span></h2></div><button className="icon-btn" onClick={()=>setCartOpen(false)}><X/></button></div>
      {cart.length===0?<div className="empty cart-empty">Tu bolsa está esperando algo bueno.</div>:<><div className="cart-lines">{cart.map(l=><div className="cart-line" key={l.product.id}><img src={l.product.imagen} alt={l.product.nombre}/><div className="line-info"><h3>{l.product.nombre}</h3><strong>{money(l.product.precio)}</strong><div className="quantity"><button onClick={()=>change(l.product.id,-1)}><Minus size={13}/></button><span>{l.quantity}</span><button onClick={()=>change(l.product.id,1)}><Plus size={13}/></button></div></div><button className="remove" onClick={()=>remove(l.product.id)}><Trash2 size={17}/></button></div>)}</div>
      <div className="cart-summary"><div><span>Subtotal</span><b>{money(subtotal)}</b></div><div><span>Envío</span><b>{shipping===0?"GRATIS":money(shipping)}</b></div><div className="grand-total"><span>Total</span><b>{money(total)}</b></div><p>{subtotal>=1200?"¡Tu envío es gratis!":`Te faltan ${money(1200-subtotal)} para envío gratis.`}</p><button className="checkout-btn" onClick={()=>setCheckout(true)}>CONTINUAR COMPRA <ArrowRight size={17}/></button></div></>}
    </aside></div>}

    {checkout&&<div className="overlay checkout-overlay" onClick={()=>setCheckout(false)}><div className="checkout-modal" onClick={e=>e.stopPropagation()}><div className="drawer-head"><div><p className="eyebrow">ÚLTIMO PASO</p><h2>CONFIRMAR <em>ORDEN.</em></h2></div><button className="icon-btn" onClick={()=>setCheckout(false)}><X/></button></div><p className="checkout-total">Total a pagar <strong>{money(total)}</strong></p><label className="field-label">MÉTODO DE PAGO SIMULADO</label><select className="payment-select" value={payment} onChange={e=>setPayment(e.target.value)}><option value="tarjeta">Tarjeta (simulación)</option><option value="transferencia">Transferencia (simulación)</option></select><p className="disclaimer">Esta compra es una simulación académica. No se realizará ningún cargo real.</p><button className="checkout-btn" onClick={buy}>CONFIRMAR COMPRA <ArrowRight size={17}/></button></div></div>}
  </div>;
}
