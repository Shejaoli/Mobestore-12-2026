import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { QueryClient, QueryClientProvider, useQueryClient } from '@tanstack/react-query';
import { Route, Switch, Router as WouterRouter, Link } from 'wouter';
import { ArrowDown, ArrowRight, ArrowUpRight, Check, ChevronLeft, ChevronRight, Copy, Instagram, MapPin, Menu, Minus, Plus, Shield, ShoppingBag, X } from 'lucide-react';
import { useAuth } from '@workspace/replit-auth-web';
import {
  getGetProductQueryKey, getListAdminProductsQueryKey, getListProductsQueryKey,
  useCreateProduct, useDeleteProduct, useGetProduct, useListAdminProducts, useListProducts,
  usePublishObject, useRequestUploadUrl, useUpdateProduct,
} from '@workspace/api-client-react';
import type { Product, ProductCategory, ProductInput } from '@workspace/api-client-react';
import './index.css';

const queryClient = new QueryClient();
const categories: Array<{ key: ProductCategory | 'all'; label: string; number: string }> = [
  { key: 'all', label: 'All', number: '01' }, { key: 'shoes', label: 'Shoes', number: '02' },
  { key: 'caps', label: 'Caps', number: '03' }, { key: 'apparel', label: 'Apparel', number: '04' },
  { key: 'accessories', label: 'Accessories', number: '05' },
];
const asImage = (path?: string) => !path ? '' : path.startsWith('/objects/') ? `/api/storage${path}` : path;
const money = (price: number) => `${new Intl.NumberFormat('en-RW').format(price)} RWF`;

function Header({ onBag, count }: { onBag: () => void; count: number }) {
  const [open, setOpen] = useState(false);
  return <header className="sticky top-0 z-40 border-b border-white/10 bg-[#11131a]/90 backdrop-blur-xl">
    <div className="mx-auto flex h-[70px] max-w-[1440px] items-center justify-between px-5 md:px-10">
      <a href="#top" className="display-font flex items-baseline text-[22px] font-extrabold tracking-[-.08em] text-[#f0eee5]" aria-label="MOBI STORE home"><span>MOBI<span className="text-[#f16a48]">.</span></span><span className="mono-font ml-2 text-[9px] font-medium tracking-[.2em]">STORE</span></a>
      <nav className="hidden items-center gap-9 md:flex">
        <a href="#collection" className="text-[11px] font-semibold uppercase tracking-[.16em] text-[#c2c1ba] transition hover:text-[#f16a48]">Collection</a>
        <a href="#about" className="text-[11px] font-semibold uppercase tracking-[.16em] text-[#c2c1ba] transition hover:text-[#f16a48]">Our corner</a>
        <a href="#contact" className="text-[11px] font-semibold uppercase tracking-[.16em] text-[#c2c1ba] transition hover:text-[#f16a48]">Find us</a>
      </nav>
      <div className="flex items-center gap-3">
        <a href="https://wa.me/250782504665" target="_blank" rel="noreferrer" className="min-h-10 border border-[#e8d64d] px-3 py-3 text-[9px] font-bold uppercase tracking-[.12em] text-[#e8d64d] transition hover:bg-[#e8d64d] hover:text-[#11131a] sm:px-4" data-testid="link-header-whatsapp">WhatsApp</a>
        <button onClick={onBag} className="flex items-center gap-2 border border-white/15 px-3 py-2 text-[10px] font-bold uppercase tracking-[.12em] transition hover:border-[#f16a48] hover:text-[#f16a48]" aria-label="Open your bag" data-testid="button-open-bag">
          <ShoppingBag size={15}/><span className="hidden sm:inline">Your bag</span><span className="text-[#f16a48]">{count.toString().padStart(2, '0')}</span>
        </button>
        <button onClick={() => setOpen(!open)} className="p-2 md:hidden" aria-label="Toggle navigation" data-testid="button-mobile-menu">{open ? <X size={19}/> : <Menu size={19}/>}</button>
      </div>
    </div>
    {open && <nav className="grid gap-0 border-t border-white/10 px-5 py-2 md:hidden">
      {[['Collection', '#collection'], ['Our corner', '#about'], ['Find us', '#contact']].map(([label, href]) => <a key={label} onClick={() => setOpen(false)} href={href} className="border-b border-white/10 py-4 text-xs uppercase tracking-[.16em]">{label}</a>)}
    </nav>}
  </header>;
}

function ImageFrame({ product, onClick }: { product: Product; onClick: () => void }) {
  const [index, setIndex] = useState(0);
  const images = product.images?.length ? product.images : [];
  return <div className="group relative aspect-[4/4.8] overflow-hidden bg-[#222630]">
    <button className="absolute inset-0 z-[1] h-full w-full" onClick={onClick} aria-label={`View ${product.title}`} data-testid={`button-view-product-${product.id}`}>
      {images[index] ? <img src={asImage(images[index])} alt={product.title} className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" /> :
        <div className="flex h-full flex-col items-center justify-center gap-3 bg-[radial-gradient(ellipse_at_50%_40%,#42434a_0%,#20232c_58%,#191b23_100%)]">
          <span className="display-font text-[clamp(1.8rem,4vw,3rem)] font-extrabold uppercase leading-[.85] tracking-[-.08em] text-[#e9e5db]/80">{product.category}</span>
          <span className="mono-font text-[9px] uppercase tracking-[.25em] text-white/40">Nyamirambo · Kigali</span>
        </div>}
    </button>
    <div className="absolute left-3 top-3 z-[2] flex flex-col items-start gap-1.5">
      {product.isNew && <span className="bg-[#f16a48] px-2.5 py-1.5 mono-font text-[9px] font-medium uppercase tracking-[.14em] text-[#11131a]">New arrival</span>}
      {product.stock !== null && product.stock > 0 && product.stock <= 2 && <span className="bg-[#e8d64d] px-2.5 py-1.5 mono-font text-[9px] font-medium uppercase tracking-[.14em] text-[#11131a]">Only {product.stock} left</span>}
    </div>
    {images.length > 1 && <div className="absolute bottom-3 right-3 z-[3] flex gap-1.5">
      <button onClick={() => setIndex((index - 1 + images.length) % images.length)} aria-label="Previous image" className="grid h-8 w-8 place-items-center bg-[#11131a]/75 backdrop-blur" data-testid={`button-image-prev-${product.id}`}><ChevronLeft size={15}/></button>
      <button onClick={() => setIndex((index + 1) % images.length)} aria-label="Next image" className="grid h-8 w-8 place-items-center bg-[#11131a]/75 backdrop-blur" data-testid={`button-image-next-${product.id}`}><ChevronRight size={15}/></button>
    </div>}
    {images.length > 1 && <div className="absolute bottom-5 left-4 z-[2] flex gap-1">{images.map((_, i) => <span key={i} className={`h-[2px] w-4 ${i === index ? 'bg-[#f16a48]' : 'bg-white/40'}`}/>)}</div>}
  </div>;
}

function ProductCard({ product, onSelect }: { product: Product; onSelect: (p: Product) => void }) {
  return <article className="reveal group">
    <ImageFrame product={product} onClick={() => onSelect(product)}/>
    <div className="flex items-start justify-between gap-3 pt-4">
      <div><p className="display-font text-[17px] font-bold leading-tight tracking-[-.03em]">{product.title}</p><p className="mono-font mt-1.5 text-[9px] uppercase tracking-[.17em] text-[#858894]">{product.category}</p><p className="mt-2 line-clamp-2 max-w-[28ch] text-[11px] leading-5 text-[#a9aab0]">{product.description}</p></div>
      <p className="mono-font pt-1 text-[11px] text-[#f16a48]">{money(product.priceRwf)}</p>
    </div>
    <button onClick={() => onSelect(product)} className="mt-4 flex w-full items-center justify-between border-t border-white/10 py-3 text-[10px] font-bold uppercase tracking-[.16em] text-[#c2c1ba] transition group-hover:text-[#f16a48]" data-testid={`button-quick-add-${product.id}`}>
      Select piece <ArrowUpRight size={14}/>
    </button>
  </article>;
}

type CartLine = { product: Product; size: string; color: string; quantity: number };
function ProductDialog({ product, onClose, add }: { product: Product; onClose: () => void; add: (line: CartLine) => void }) {
  const { data: fresh } = useGetProduct(product.id, { query: { enabled: !!product.id, queryKey: getGetProductQueryKey(product.id) } });
  const item = fresh ?? product;
  const [size, setSize] = useState(item.sizes?.[0] ?? '');
  const [color, setColor] = useState(item.colors?.[0] ?? '');
  const [qty, setQty] = useState(1);
  const [image, setImage] = useState(0);
  return <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-6" onClick={onClose}>
    <div className="relative grid max-h-[94dvh] w-full max-w-[980px] overflow-y-auto bg-[#171a22] sm:grid-cols-2" onClick={e => e.stopPropagation()}>
      <button onClick={onClose} className="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center bg-[#11131a]/70" aria-label="Close product details" data-testid="button-close-product"><X size={18}/></button>
      <div className="relative aspect-[1/1] bg-[#222630] sm:aspect-auto sm:min-h-[520px]">
        {item.images?.[image] ? <img src={asImage(item.images[image])} alt={item.title} className="h-full w-full object-cover"/> : <div className="grid h-full min-h-[300px] place-items-center display-font text-5xl font-extrabold uppercase text-white/60">{item.category}</div>}
        {(item.images?.length ?? 0) > 1 && <div className="absolute inset-x-0 bottom-0 flex justify-between p-4"><button onClick={() => setImage((image - 1 + item.images.length) % item.images.length)} className="grid h-10 w-10 place-items-center bg-black/70" aria-label="Previous product image"><ChevronLeft/></button><button onClick={() => setImage((image + 1) % item.images.length)} className="grid h-10 w-10 place-items-center bg-black/70" aria-label="Next product image"><ChevronRight/></button></div>}
      </div>
      <div className="flex flex-col p-6 sm:p-10">
        <span className="mono-font text-[10px] uppercase tracking-[.2em] text-[#f16a48]">{item.category} / Kigali</span>
        <h2 className="display-font mt-4 text-4xl font-extrabold leading-[.95] tracking-[-.06em] sm:text-5xl">{item.title}</h2>
        <p className="mono-font mt-5 text-sm text-[#f16a48]">{money(item.priceRwf)}</p>
        <p className="mt-6 max-w-md text-sm leading-7 text-[#a9aab0]">{item.description || 'Made for the pace of the city. Pick your fit and we will confirm the details on WhatsApp.'}</p>
        {item.sizes?.length > 0 && <div className="mt-7"><label className="mono-font text-[9px] uppercase tracking-[.18em] text-[#9497a1]">Choose size</label><div className="mt-2 flex flex-wrap gap-2">{item.sizes.map(s => <button key={s} onClick={() => setSize(s)} className={`min-w-11 border px-3 py-2 text-xs ${size === s ? 'border-[#f16a48] bg-[#f16a48] text-[#11131a]' : 'border-white/15 text-[#d7d5cd]'}`} data-testid={`button-size-${s}`}>{s}</button>)}</div></div>}
        {item.colors?.length > 0 && <div className="mt-5"><label className="mono-font text-[9px] uppercase tracking-[.18em] text-[#9497a1]">Colorway</label><div className="mt-2 flex flex-wrap gap-2">{item.colors.map(c => <button key={c} onClick={() => setColor(c)} className={`border px-3 py-2 text-xs ${color === c ? 'border-[#e8d64d] text-[#e8d64d]' : 'border-white/15 text-[#d7d5cd]'}`} data-testid={`button-color-${c}`}>{c}</button>)}</div></div>}
        <div className="mt-6 flex items-center justify-between border-y border-white/10 py-4"><span className="mono-font text-[9px] uppercase tracking-[.17em] text-[#9497a1]">Quantity</span><div className="flex items-center gap-4"><button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease quantity"><Minus size={15}/></button><span className="mono-font text-sm">{qty.toString().padStart(2, '0')}</span><button onClick={() => setQty(qty + 1)} aria-label="Increase quantity"><Plus size={15}/></button></div></div>
        <button onClick={() => { add({ product: item, size, color, quantity: qty }); onClose(); }} className="mt-6 flex min-h-14 items-center justify-between bg-[#f16a48] px-5 text-[11px] font-bold uppercase tracking-[.16em] text-[#11131a] transition hover:bg-[#ff805d]" data-testid="button-add-to-bag"><span>Pay now · {money(item.priceRwf * qty)}</span><ArrowRight size={17}/></button>
        <p className="mt-4 text-[11px] leading-5 text-[#858894]">Local delivery across Kigali. Delivery fee confirmed on WhatsApp.</p>
      </div>
    </div>
  </div>;
}

function Checkout({ cart, close, onDone }: { cart: CartLine[]; close: () => void; onDone: () => void }) {
  const [stage, setStage] = useState<'details' | 'payment'>('details');
  const [paymentMethod, setPaymentMethod] = useState<'mtn' | 'whatsapp'>('mtn');
  const [form, setForm] = useState({ name: '', phone: '', address: '' });
  const [copied, setCopied] = useState(false);
  const total = cart.reduce((sum, line) => sum + line.product.priceRwf * line.quantity, 0);
  const message = encodeURIComponent([
    "Hi MOBI STORE, I'd like to place an order:",
    ...cart.map(l => `${l.product.title} — ${l.size || 'size n/a'} / ${l.color || 'color n/a'} × ${l.quantity} — ${money(l.product.priceRwf * l.quantity)}`),
    `Items total: ${money(total)}`,
    'Delivery fee: please confirm on WhatsApp.',
    `Current total before delivery: ${money(total)}`,
    `Payment method: ${paymentMethod === 'mtn' ? 'MTN Mobile Money' : 'Arrange with the store'}`,
    `Name: ${form.name}`,
    `Phone: ${form.phone}`,
    `Delivery address: ${form.address}`,
    'Please confirm the order and delivery fee.',
  ].join('\n'));
  const copyNumber = async () => {
    try {
      await navigator.clipboard.writeText('0782504665');
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };
  const submit = (e: FormEvent) => { e.preventDefault(); setStage('payment'); };
  const orderSummary = <div className="mt-5 border-y border-white/10 py-4">
    <p className="mono-font mb-3 text-[9px] uppercase tracking-[.18em] text-[#f16a48]">Order summary</p>
    <div className="grid gap-3">{cart.map((line, index) => <div key={`${line.product.id}-${line.size}-${line.color}-${index}`} className="flex justify-between gap-4 text-xs">
      <span className="min-w-0 text-[#d0cfc9]">{line.product.title}<span className="mt-1 block text-[10px] text-[#858894]">{line.size || 'Size n/a'} / {line.color || 'Color n/a'} · Qty {line.quantity}</span></span>
      <span className="mono-font shrink-0 text-[#f0eee5]">{money(line.product.priceRwf * line.quantity)}</span>
    </div>)}</div>
    <div className="mt-4 border-t border-white/10 pt-3">
      <div className="flex justify-between text-xs text-[#a9aab0]"><span>Items cost</span><span className="mono-font text-[#f0eee5]">{money(total)}</span></div>
      <div className="mt-2 flex justify-between text-xs text-[#a9aab0]"><span>Delivery fee</span><span className="mono-font text-[#e8d64d]">Confirm on WhatsApp</span></div>
      <div className="mt-3 flex justify-between text-xs font-semibold"><span>Total before delivery</span><span className="mono-font text-[#f16a48]">{money(total)}</span></div>
    </div>
  </div>;
  return <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/80 p-0 backdrop-blur-sm sm:items-center sm:p-6" onClick={close}>
    <section className="relative max-h-[94dvh] w-full max-w-[640px] overflow-y-auto bg-[#171a22] p-6 sm:p-10" onClick={e => e.stopPropagation()}>
      <button onClick={close} aria-label="Close checkout" className="absolute right-4 top-4 p-2" data-testid="button-close-checkout"><X size={18}/></button>
      <div className="mono-font text-[9px] uppercase tracking-[.22em] text-[#f16a48]">MOBI STORE · ORDER {stage === 'details' ? '01' : '02'}</div>
      {cart.length === 0 ? <div className="py-10"><h2 className="display-font mt-3 text-4xl font-extrabold tracking-[-.06em]">Bag’s still empty.</h2><p className="mt-3 text-sm text-[#a9aab0]">Find a piece from the current line first.</p><button onClick={close} className="mt-7 min-h-12 bg-[#f16a48] px-5 text-[10px] font-bold uppercase tracking-[.16em] text-[#11131a]" data-testid="button-empty-bag-close">Back to the collection</button></div>
      : stage === 'details' ? <>
        <h2 className="display-font mt-3 text-4xl font-extrabold tracking-[-.06em]">Where to?</h2><p className="mt-2 text-sm text-[#a9aab0]">Drop your details. We will confirm your order on WhatsApp.</p>
        <form onSubmit={submit} className="mt-7 grid gap-4">
          {[['name', 'Your name', 'Name for the order'], ['phone', 'Phone number', '07...'], ['address', 'Delivery address in Kigali', 'Area, street, house or landmark']].map(([key, label, placeholder]) => <label key={key} className="grid gap-2"><span className="mono-font text-[9px] uppercase tracking-[.16em] text-[#a9aab0]">{label}</span><input required type={key === 'phone' ? 'tel' : 'text'} value={form[key as keyof typeof form]} onChange={e => setForm({...form, [key]: e.target.value})} placeholder={placeholder} className="input-dark min-h-12 px-4 text-sm" data-testid={`input-checkout-${key}`}/></label>)}
          {orderSummary}
          <button className="mt-2 flex min-h-14 items-center justify-between bg-[#f16a48] px-5 text-[11px] font-bold uppercase tracking-[.16em] text-[#11131a]" data-testid="button-checkout-continue">Continue to payment <ArrowRight size={17}/></button>
        </form>
      </> : <>
      {stage === 'payment' && <div className="mt-5">
        <h2 className="display-font text-4xl font-extrabold tracking-[-.06em]">Payment &amp; order.</h2>
        <p className="mt-3 max-w-lg text-sm leading-6 text-[#a9aab0]">Review your pieces and choose how you would like to arrange payment. Delivery cost is confirmed with the store on WhatsApp.</p>
        {orderSummary}
        <div className="mt-5 grid gap-2 sm:grid-cols-2" role="group" aria-label="Select payment method">
          <button type="button" onClick={() => setPaymentMethod('mtn')} aria-pressed={paymentMethod === 'mtn'} className={`border p-4 text-left ${paymentMethod === 'mtn' ? 'border-[#f16a48] bg-[#251c1c]' : 'border-white/15'}`} data-testid="button-payment-mtn"><span className="mono-font block text-[9px] uppercase tracking-[.16em] text-[#f16a48]">Payment option</span><span className="mt-2 block text-sm font-semibold">MTN Mobile Money</span></button>
          <button type="button" onClick={() => setPaymentMethod('whatsapp')} aria-pressed={paymentMethod === 'whatsapp'} className={`border p-4 text-left ${paymentMethod === 'whatsapp' ? 'border-[#f16a48] bg-[#251c1c]' : 'border-white/15'}`} data-testid="button-payment-other"><span className="mono-font block text-[9px] uppercase tracking-[.16em] text-[#f16a48]">Payment option</span><span className="mt-2 block text-sm font-semibold">Arrange on WhatsApp</span></button>
        </div>
        {paymentMethod === 'mtn' ? <div className="mt-5 border border-white/15 bg-[#11131a] p-5">
          <span className="mono-font text-[9px] uppercase tracking-[.18em] text-[#a9aab0]">MTN Mobile Money</span>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3"><span className="display-font text-3xl font-bold tracking-[.05em]">078 250 4665</span><button type="button" onClick={copyNumber} className="flex items-center gap-2 border border-white/20 px-3 py-2 text-[10px] uppercase tracking-[.12em]" data-testid="button-copy-momo">{copied ? <Check size={14}/> : <Copy size={14}/>} {copied ? 'Copied' : 'Copy number'}</button></div>
          <div className="mt-3 text-xs text-[#a9aab0]">Recipient: MOBI STORE. Verify the recipient name shown in your MTN MoMo prompt before authorizing.</div>
          <div className="mt-4 flex justify-between border-t border-white/10 pt-4 text-xs"><span className="text-[#a9aab0]">Amount before delivery</span><span className="mono-font text-[#f16a48]">{money(total)}</span></div>
        </div> : <div className="mt-5 border border-white/15 bg-[#11131a] p-5 text-sm leading-6 text-[#a9aab0]">Tell us your preferred payment option in WhatsApp. We will confirm the order and delivery fee directly.</div>}
        <div className="mt-5 flex gap-3 border-l-2 border-[#e8d64d] pl-4"><Shield size={16} className="mt-0.5 shrink-0 text-[#e8d64d]"/><p className="text-xs leading-5 text-[#a9aab0]">No online payment is taken here. MOBI STORE confirms payment and delivery directly with you.</p></div>
        <a href={`https://wa.me/250782504665?text=${message}`} target="_blank" rel="noreferrer" onClick={onDone} className="mt-7 flex min-h-14 w-full items-center justify-between bg-[#f16a48] px-5 text-[11px] font-bold uppercase tracking-[.16em] text-[#11131a]" data-testid="link-send-whatsapp"><span>{paymentMethod === 'mtn' ? 'I have paid, send on WhatsApp' : 'Send order on WhatsApp'}</span><ArrowUpRight size={17}/></a>
        <button type="button" onClick={() => setStage('details')} className="mt-4 w-full py-3 text-xs text-[#a9aab0] hover:text-white" data-testid="button-checkout-back">Back to delivery details</button>
      </div>}
      </>}
    </section>
  </div>;
}

function Storefront() {
  const { data, isLoading, isError, refetch } = useListProducts(undefined, { query: { queryKey: getListProductsQueryKey() } });
  const products = data ?? [];
  const [filter, setFilter] = useState<ProductCategory | 'all'>('all');
  const [active, setActive] = useState<Product | null>(null);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [checkout, setCheckout] = useState(false);
  const shown = useMemo(() => filter === 'all' ? products : products.filter(p => p.category === filter), [filter, products]);
  const add = (line: CartLine) => setCart(prev => {
    const match = prev.findIndex(x => x.product.id === line.product.id && x.size === line.size && x.color === line.color);
    if (match < 0) return [...prev, line];
    return prev.map((x, i) => i === match ? {...x, quantity: x.quantity + line.quantity} : x);
  });
  const count = cart.reduce((n, l) => n + l.quantity, 0);
  const jumpToCollection = () => document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
  return <div id="top" className="grain min-h-[100dvh] bg-[#11131a] text-[#f0eee5]">
    <Header count={count} onBag={() => setCheckout(true)}/>
    <main>
      <section className="relative min-h-[690px] overflow-hidden border-b border-white/10 lg:min-h-[760px]">
        <div className="hero-grid absolute inset-0 opacity-60"/>
        <div className="absolute inset-0 bg-[linear-gradient(90deg,#11131a_0%,rgba(17,19,26,.95)_34%,rgba(17,19,26,.35)_67%,rgba(17,19,26,.08)_100%)]"/>
        <div className="absolute bottom-0 right-0 top-0 w-full md:w-[63%]">
          <img src="/mobi-campaign.png" alt="MOBI streetwear in the streets of Kigali" className="h-full w-full object-cover object-[60%_center] opacity-80"/>
          <div className="absolute inset-0 bg-gradient-to-r from-[#11131a] via-[#11131a]/15 to-transparent"/>
          <div className="absolute inset-0 bg-gradient-to-t from-[#11131a] via-transparent to-[#11131a]/25"/>
        </div>
        <div className="relative mx-auto flex min-h-[690px] max-w-[1440px] flex-col justify-center px-5 pb-20 pt-24 md:min-h-[760px] md:px-10">
          <div className="max-w-[760px] reveal">
            <div className="mono-font mb-8 flex items-center gap-3 text-[10px] uppercase tracking-[.24em] text-[#e8d64d]"><span className="h-px w-8 bg-[#e8d64d]"/>MOBI STORE · Nyamirambo, Biryogo Kukagari, Kigali</div>
            <h1 className="display-font max-w-[740px] text-[clamp(4rem,13vw,10rem)] font-extrabold uppercase leading-[.76] tracking-[-.095em]">Made of<br/><span className="text-[#f16a48]">this</span> city<span className="text-[#f16a48]">.</span></h1>
            <p className="mt-8 max-w-[420px] text-sm leading-6 text-[#c0c0c3] md:text-base">Streetwear, shoes, caps, chains, and accessories. Local energy, no borrowed uniform. Pick your piece and let’s get it to you.</p>
            <button onClick={jumpToCollection} className="mt-8 flex min-h-14 items-center gap-8 bg-[#f16a48] px-5 text-[10px] font-bold uppercase tracking-[.18em] text-[#11131a] transition hover:bg-[#ff805d]" data-testid="button-shop-now">Shop now <ArrowDown size={15}/></button>
            <div className="mt-6 flex flex-wrap gap-2">
              <span className="border border-white/20 px-3 py-2 mono-font text-[8px] uppercase tracking-[.13em] text-[#d1d0ca]">Delivery available in Kigali</span>
              <span className="border border-white/20 px-3 py-2 mono-font text-[8px] uppercase tracking-[.13em] text-[#d1d0ca]">Pay with MTN MoMo</span>
              <a href="https://wa.me/250782504665" target="_blank" rel="noreferrer" className="border border-[#e8d64d]/60 px-3 py-2 mono-font text-[8px] uppercase tracking-[.13em] text-[#e8d64d]" data-testid="link-order-whatsapp-badge">Order on WhatsApp</a>
            </div>
          </div>
          <div className="absolute bottom-7 left-5 right-5 flex items-end justify-between border-t border-white/20 pt-4 md:left-10 md:right-10">
            <span className="mono-font text-[9px] uppercase tracking-[.2em] text-white/60">Street uniform / 2026</span>
            <span className="mono-font text-[9px] uppercase tracking-[.2em] text-white/60">01 — Kigali, Rwanda</span>
          </div>
          <div className="absolute right-10 top-1/2 hidden -translate-y-1/2 rotate-90 mono-font text-[9px] uppercase tracking-[.3em] text-white/55 xl:block">Own your corner</div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-20 md:px-10 md:py-28" id="collection">
        <div className="flex flex-col justify-between gap-8 border-b border-white/10 pb-8 md:flex-row md:items-end">
          <div><p className="mono-font text-[10px] uppercase tracking-[.22em] text-[#f16a48]">01 / The current line</p><h2 className="display-font mt-4 text-5xl font-extrabold uppercase tracking-[-.07em] sm:text-7xl">The Collection<span className="text-[#f16a48]">.</span></h2></div>
          <p className="max-w-[320px] text-sm leading-6 text-[#a9aab0]">Tap a piece to choose your options and order.</p>
        </div>
        <div className="mt-7 flex gap-2 overflow-x-auto pb-2">
          {categories.map(cat => <button key={cat.key} onClick={() => setFilter(cat.key)} className={`flex shrink-0 items-center gap-3 border px-3.5 py-2.5 text-[10px] font-bold uppercase tracking-[.12em] transition ${filter === cat.key ? 'border-[#f16a48] bg-[#f16a48] text-[#11131a]' : 'border-white/15 text-[#a9aab0] hover:border-white/40 hover:text-[#f0eee5]'}`} data-testid={`button-filter-${cat.key}`}><span className="mono-font text-[8px] opacity-60">{cat.number}</span>{cat.label}</button>)}
        </div>
        {isLoading ? <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">{[1,2,3,4].map(n => <div key={n} className="animate-pulse"><div className="aspect-[4/4.8] bg-[#222630]"/><div className="mt-4 h-4 w-2/3 bg-[#222630]"/><div className="mt-3 h-3 w-1/3 bg-[#222630]"/></div>)}</div>
          : isError ? <div className="mt-10 border border-[#f16a48]/40 p-8 text-center"><p className="display-font text-2xl font-bold">Couldn’t load the line.</p><p className="mt-2 text-sm text-[#a9aab0]">Give it another try in a moment.</p><button onClick={() => refetch()} className="mt-5 border border-[#f16a48] px-5 py-3 text-[10px] uppercase tracking-[.15em]" data-testid="button-retry-products">Try again</button></div>
          : shown.length ? <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-5 md:grid-cols-3 md:gap-y-12 lg:grid-cols-4 lg:gap-x-7">{shown.map(p => <ProductCard key={p.id} product={p} onSelect={setActive}/>)}</div>
          : <div className="mt-8 border border-dashed border-white/20 px-6 py-16 text-center"><p className="mono-font text-[10px] uppercase tracking-[.18em] text-[#f16a48]">Nothing in this lane yet</p><p className="display-font mt-3 text-2xl font-bold">Check back for the next drop.</p><button onClick={() => setFilter('all')} className="mt-5 text-xs underline underline-offset-4">See all pieces</button></div>}
      </section>

      <section id="about" className="relative overflow-hidden border-y border-white/10 bg-[#171a22]">
        <div className="absolute -right-20 top-1/2 hidden -translate-y-1/2 select-none display-font text-[30vw] font-extrabold leading-none tracking-[-.12em] text-white/[.025] lg:block">M</div>
        <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-20 md:grid-cols-[1fr_.8fr] md:px-10 md:py-28">
          <div><p className="mono-font text-[10px] uppercase tracking-[.22em] text-[#e8d64d]">02 / Our corner</p><h2 className="display-font mt-5 max-w-[700px] text-5xl font-extrabold leading-[.9] tracking-[-.075em] sm:text-7xl">No map needed.<br/>You know the<br/><span className="text-[#f16a48]">feeling.</span></h2></div>
          <div className="flex flex-col justify-end"><p className="max-w-[440px] text-sm leading-7 text-[#adaeb4]">MOBI comes from the movement of Nyamirambo. The late light on Biryogo. The long way home because the streets are still alive. We make clothes for people who already know their way.</p><div className="mt-8 flex items-center gap-3 border-t border-white/10 pt-5"><MapPin size={16} className="text-[#f16a48]"/><span className="mono-font text-[10px] uppercase tracking-[.14em] text-[#c7c5bd]">Nyamirambo, Biryogo Kukagari</span></div></div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1440px] gap-5 px-5 py-12 md:grid-cols-2 md:px-10 md:py-16">
        <div className="relative flex min-h-[220px] flex-col justify-between overflow-hidden border border-white/10 bg-[#1b1e27] p-6 md:min-h-[260px] md:p-8">
          <span className="mono-font text-[9px] uppercase tracking-[.2em] text-[#e8d64d]">Delivery / Kigali</span>
          <div><h3 className="display-font text-3xl font-bold tracking-[-.05em]">Door to your block.</h3><p className="mt-2 max-w-sm text-sm text-[#a9aab0]">We deliver around Kigali. Delivery fee is confirmed with you on WhatsApp.</p></div>
          <ArrowUpRight className="absolute right-6 top-6 text-[#f16a48]" size={18}/>
        </div>
        <div className="relative flex min-h-[220px] flex-col justify-between overflow-hidden border border-[#f16a48]/40 bg-[#251c1c] p-6 md:min-h-[260px] md:p-8">
          <span className="mono-font text-[9px] uppercase tracking-[.2em] text-[#f16a48]">Payment / MTN MoMo</span>
          <div><h3 className="display-font text-3xl font-bold tracking-[-.05em]">Pay the local way.</h3><p className="mt-2 text-sm text-[#c1b8b5]">Manual MoMo payment to <span className="mono-font text-[#f0eee5]">078 250 4665</span>. We’ll confirm everything directly.</p></div>
          <span className="absolute right-6 top-4 display-font text-6xl font-extrabold text-[#f16a48]/10">M</span>
        </div>
      </section>
    </main>
    <footer id="contact" className="border-t border-white/10 bg-[#0d0f15]">
      <div className="mx-auto max-w-[1440px] px-5 py-12 md:px-10 md:py-16">
        <div className="grid gap-10 md:grid-cols-[1fr_1fr_1fr]">
          <div><a href="#top" className="display-font text-3xl font-extrabold tracking-[-.08em]">MOBI<span className="text-[#f16a48]">.</span></a><p className="mt-3 max-w-xs text-xs leading-6 text-[#92949c]">Streetwear from Nyamirambo. For the ones moving through the city.</p></div>
          <div><p className="mono-font text-[9px] uppercase tracking-[.2em] text-[#f16a48]">Talk to the store</p><a href="tel:0782504665" className="mt-3 block text-sm text-[#e2e0d8]">078 250 4665</a><a href="tel:0738398009" className="mt-2 block text-sm text-[#e2e0d8]">073 839 8009</a><p className="mt-4 text-xs text-[#92949c]">Nyamirambo, Biryogo Kukagari<br/>Kigali, Rwanda</p></div>
          <div><p className="mono-font text-[9px] uppercase tracking-[.2em] text-[#f16a48]">Keep up</p><a href="https://instagram.com/mobi_storeee" target="_blank" rel="noreferrer" className="mt-3 flex items-center gap-2 text-sm text-[#e2e0d8]"><Instagram size={14}/> @mobi_storeee</a><a href="https://instagram.com/mobiii_official" target="_blank" rel="noreferrer" className="mt-2 flex items-center gap-2 text-sm text-[#e2e0d8]"><Instagram size={14}/> @mobiii_official</a><a href="https://wa.me/250782504665" target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 border border-white/20 px-3 py-2 text-[9px] uppercase tracking-[.14em]">WhatsApp the store <ArrowUpRight size={12}/></a></div>
        </div>
        <div className="mt-12 flex flex-col justify-between gap-3 border-t border-white/10 pt-5 sm:flex-row"><span className="mono-font text-[9px] uppercase tracking-[.13em] text-[#777b86]">© 2026 MOBI STORE, Kigali, Rwanda. All rights reserved.</span><span className="mono-font text-[9px] uppercase tracking-[.13em] text-[#777b86]">Built for the movement.</span></div>
      </div>
    </footer>
    <a href="https://wa.me/250782504665" target="_blank" rel="noreferrer" className="fixed bottom-5 right-5 z-40 flex items-center gap-2 border border-[#e8d64d] bg-[#e8d64d] px-4 py-3 text-[10px] font-bold uppercase tracking-[.14em] text-[#11131a] shadow-[0_12px_32px_rgba(0,0,0,.3)] transition hover:-translate-y-1" data-testid="link-whatsapp-sticky"><span className="h-2 w-2 rounded-full bg-[#11131a]"/> WhatsApp</a>
    {active && <ProductDialog product={active} onClose={() => setActive(null)} add={line => { add(line); setCheckout(true); }}/>}
    {checkout && <Checkout cart={cart} close={() => setCheckout(false)} onDone={() => {setCheckout(false); setCart([]);}}/>}
  </div>;
}

const emptyInput: ProductInput = { title: '', description: '', priceRwf: 0, category: 'apparel', sizes: [], colors: [], images: [], stock: null, isNew: false, isActive: true };
function ProductEditor({ product, close, saved }: { product?: Product; close: () => void; saved: () => void }) {
  const qc = useQueryClient();
  const [form, setForm] = useState<ProductInput>(product ? { title: product.title, description: product.description, priceRwf: product.priceRwf, category: product.category, sizes: product.sizes, colors: product.colors, images: product.images, stock: product.stock, isNew: product.isNew, isActive: product.isActive } : emptyInput);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const create = useCreateProduct();
  const update = useUpdateProduct();
  const requestUpload = useRequestUploadUrl();
  const publish = usePublishObject();
  const pending = create.isPending || update.isPending;
  const set = <K extends keyof ProductInput>(key: K, value: ProductInput[K]) => setForm(prev => ({ ...prev, [key]: value }));
  const uploadFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true); setError('');
    try {
      const paths: string[] = [];
      for (const file of Array.from(files)) {
        const signed = await requestUpload.mutateAsync({ data: { name: file.name, size: file.size, contentType: file.type || 'application/octet-stream' } });
        const result = await fetch(signed.uploadURL, { method: 'PUT', headers: { 'Content-Type': file.type }, body: file });
        if (!result.ok) throw new Error('The image upload did not finish. Try again.');
        const publicObject = await publish.mutateAsync({ data: { objectPath: signed.objectPath } });
        paths.push(publicObject.objectPath);
      }
      set('images', [...form.images, ...paths]);
    } catch (err) { setError(err instanceof Error ? err.message : 'Image upload failed.'); }
    finally { setUploading(false); }
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault(); setError('');
    if (!form.title.trim()) { setError('Add a product title before saving.'); return; }
    const payload: ProductInput = { ...form, title: form.title.trim(), priceRwf: Number(form.priceRwf), stock: form.stock === null || form.stock === undefined ? null : Number(form.stock) };
    const onSuccess = () => { qc.invalidateQueries({ queryKey: getListAdminProductsQueryKey() }); qc.invalidateQueries({ queryKey: getListProductsQueryKey() }); saved(); close(); };
    if (product) update.mutate({ id: product.id, data: payload }, { onSuccess, onError: e => setError(e.message || 'Could not update this piece.') });
    else create.mutate({ data: payload }, { onSuccess, onError: e => setError(e.message || 'Could not add this piece.') });
  };
  return <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-5" onClick={close}>
    <form onSubmit={submit} onClick={e => e.stopPropagation()} className="max-h-[95dvh] w-full max-w-[760px] overflow-y-auto bg-[#171a22] p-5 sm:p-8">
      <div className="flex items-start justify-between border-b border-white/10 pb-5"><div><p className="mono-font text-[9px] uppercase tracking-[.2em] text-[#f16a48]">Catalog / {product ? 'Edit piece' : 'New piece'}</p><h2 className="display-font mt-2 text-3xl font-bold tracking-[-.05em]">{product ? 'Tune the details.' : 'Add to the line.'}</h2></div><button type="button" onClick={close} className="p-2" aria-label="Close editor"><X size={18}/></button></div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <label className="grid gap-2 sm:col-span-2"><span className="field-label">Title</span><input value={form.title} onChange={e => set('title', e.target.value)} className="input-dark min-h-11 px-3 text-sm" required data-testid="input-product-title"/></label>
        <label className="grid gap-2 sm:col-span-2"><span className="field-label">Description</span><textarea value={form.description} onChange={e => set('description', e.target.value)} className="input-dark min-h-24 px-3 py-3 text-sm" data-testid="input-product-description"/></label>
        <label className="grid gap-2"><span className="field-label">Price · RWF</span><input type="number" min="0" value={form.priceRwf} onChange={e => set('priceRwf', Number(e.target.value))} className="input-dark min-h-11 px-3 text-sm" required data-testid="input-product-price"/></label>
        <label className="grid gap-2"><span className="field-label">Category</span><select value={form.category} onChange={e => set('category', e.target.value as ProductCategory)} className="input-dark min-h-11 px-3 text-sm">{categories.filter(c => c.key !== 'all').map(c => <option key={c.key} value={c.key}>{c.label}</option>)}</select></label>
        <label className="grid gap-2"><span className="field-label">Sizes · comma separated</span><input value={form.sizes.join(', ')} onChange={e => set('sizes', e.target.value.split(',').map(x => x.trim()).filter(Boolean))} placeholder="S, M, L" className="input-dark min-h-11 px-3 text-sm" data-testid="input-product-sizes"/></label>
        <label className="grid gap-2"><span className="field-label">Colors · comma separated</span><input value={form.colors.join(', ')} onChange={e => set('colors', e.target.value.split(',').map(x => x.trim()).filter(Boolean))} placeholder="Black, Sand" className="input-dark min-h-11 px-3 text-sm" data-testid="input-product-colors"/></label>
        <label className="grid gap-2"><span className="field-label">Stock · leave blank if unknown</span><input type="number" min="0" value={form.stock ?? ''} onChange={e => set('stock', e.target.value === '' ? null : Number(e.target.value))} className="input-dark min-h-11 px-3 text-sm" data-testid="input-product-stock"/></label>
        <div className="flex flex-wrap items-center gap-5 sm:col-span-2">
          <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={!!form.isNew} onChange={e => set('isNew', e.target.checked)} className="accent-[#f16a48]" data-testid="input-product-new"/> New arrival</label>
          <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={!!form.isActive} onChange={e => set('isActive', e.target.checked)} className="accent-[#f16a48]" data-testid="input-product-active"/> Visible in store</label>
        </div>
        <div className="sm:col-span-2">
          <span className="field-label">Product images</span>
          <div className="mt-2 flex flex-wrap gap-2">{form.images.map((path, i) => <div key={`${path}-${i}`} className="group relative h-20 w-20 overflow-hidden border border-white/15 bg-[#222630]"><img src={asImage(path)} alt={`Product image ${i + 1}`} className="h-full w-full object-cover"/><button type="button" onClick={() => set('images', form.images.filter((_, ix) => ix !== i))} className="absolute right-1 top-1 grid h-6 w-6 place-items-center bg-black/80" aria-label="Remove image"><X size={12}/></button></div>)}
            <label className={`grid h-20 w-20 cursor-pointer place-items-center border border-dashed border-white/25 text-center text-[9px] uppercase tracking-[.1em] text-[#a9aab0] hover:border-[#f16a48] ${uploading ? 'opacity-50' : ''}`}><span>{uploading ? 'Uploading' : 'Add image'}</span><input type="file" accept="image/*" multiple disabled={uploading} onChange={e => { void uploadFiles(e.target.files); e.currentTarget.value = ''; }} className="sr-only" data-testid="input-product-image"/></label>
          </div>
        </div>
      </div>
      {error && <p className="mt-4 border border-red-400/30 bg-red-950/30 px-3 py-2 text-xs text-red-200" role="alert" data-testid="status-editor-error">{error}</p>}
      <div className="mt-7 flex flex-col-reverse gap-3 border-t border-white/10 pt-5 sm:flex-row sm:justify-end"><button type="button" onClick={close} className="min-h-12 border border-white/15 px-5 text-[10px] uppercase tracking-[.14em]">Cancel</button><button disabled={pending || uploading} className="min-h-12 bg-[#f16a48] px-6 text-[10px] font-bold uppercase tracking-[.14em] text-[#11131a] disabled:opacity-50" data-testid="button-save-product">{pending ? 'Saving…' : product ? 'Save changes' : 'Add piece'}</button></div>
    </form>
  </div>;
}

function Admin() {
  const { user, isLoading, isAuthenticated, login, logout } = useAuth();
  const qc = useQueryClient();
  const productsQuery = useListAdminProducts({ query: { enabled: isAuthenticated, queryKey: getListAdminProductsQueryKey(), retry: false } });
  const remove = useDeleteProduct();
  const [editing, setEditing] = useState<Product | null | 'new'>(null);
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState('');
  const products = productsQuery.data ?? [];
  const visible = products.filter(p => `${p.title} ${p.category}`.toLowerCase().includes(query.toLowerCase()));
  useEffect(() => {
    if (!notice) return undefined;
    const t = window.setTimeout(() => setNotice(''), 2600);
    return () => window.clearTimeout(t);
  }, [notice]);
  if (isLoading) return <div className="grid min-h-[100dvh] place-items-center bg-[#11131a] px-5 text-[#f0eee5]"><div className="w-full max-w-sm animate-pulse"><div className="h-3 w-24 bg-[#282b35]"/><div className="mt-5 h-9 w-2/3 bg-[#282b35]"/><div className="mt-4 h-16 bg-[#282b35]"/></div></div>;
  if (!isAuthenticated) return <main className="grid min-h-[100dvh] place-items-center bg-[#11131a] px-5 text-[#f0eee5]"><div className="w-full max-w-md border border-white/10 bg-[#171a22] p-8 sm:p-10"><Link href="/" className="display-font text-xl font-extrabold tracking-[-.08em]">MOBI<span className="text-[#f16a48]">.</span></Link><p className="mono-font mt-10 text-[9px] uppercase tracking-[.2em] text-[#f16a48]">Store owner access</p><h1 className="display-font mt-3 text-4xl font-extrabold tracking-[-.06em]">Your catalog,<br/>your corner.</h1><p className="mt-4 text-sm leading-6 text-[#a9aab0]">Sign in with your store owner account to manage the MOBI line.</p><button onClick={login} className="mt-8 flex min-h-14 w-full items-center justify-between bg-[#f16a48] px-5 text-[10px] font-bold uppercase tracking-[.16em] text-[#11131a]" data-testid="button-admin-login">Sign in to manage <ArrowRight size={16}/></button><Link href="/" className="mt-5 block text-center text-xs text-[#a9aab0] hover:text-white">Back to storefront</Link></div></main>;
  if (productsQuery.isError) return <main className="grid min-h-[100dvh] place-items-center bg-[#11131a] px-5 text-[#f0eee5]"><div className="max-w-md border border-[#f16a48]/35 bg-[#171a22] p-8 text-center"><Shield size={28} className="mx-auto text-[#f16a48]"/><p className="mono-font mt-5 text-[9px] uppercase tracking-[.2em] text-[#f16a48]">Access denied</p><h1 className="display-font mt-3 text-3xl font-bold">This corner is for the owner.</h1><p className="mt-3 text-sm leading-6 text-[#a9aab0]">Your account is signed in, but it does not have catalog access. Contact the store owner if you think this is a mistake.</p><div className="mt-7 flex justify-center gap-3"><button onClick={() => productsQuery.refetch()} className="border border-white/20 px-4 py-3 text-[10px] uppercase tracking-[.14em]" data-testid="button-admin-retry">Try again</button><button onClick={logout} className="bg-[#f16a48] px-4 py-3 text-[10px] font-bold uppercase tracking-[.14em] text-[#11131a]" data-testid="button-admin-logout">Sign out</button></div></div></main>;
  return <main className="min-h-[100dvh] bg-[#11131a] text-[#f0eee5]">
    <header className="border-b border-white/10 bg-[#151820]"><div className="mx-auto flex max-w-[1320px] items-center justify-between px-5 py-4 md:px-9"><Link href="/" className="display-font text-xl font-extrabold tracking-[-.08em]">MOBI<span className="text-[#f16a48]">.</span> <span className="mono-font ml-2 text-[9px] font-normal uppercase tracking-[.18em] text-[#a9aab0]">Catalog desk</span></Link><div className="flex items-center gap-3"><span className="hidden text-xs text-[#a9aab0] sm:block">{user?.email ?? user?.firstName ?? 'Store owner'}</span><button onClick={logout} className="border border-white/15 px-3 py-2 text-[9px] uppercase tracking-[.13em] hover:border-[#f16a48]" data-testid="button-admin-logout">Sign out</button></div></div></header>
    <div className="mx-auto max-w-[1320px] px-5 py-9 md:px-9 md:py-14">
      <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end"><div><p className="mono-font text-[9px] uppercase tracking-[.22em] text-[#f16a48]">MOBI STORE / owner desk</p><h1 className="display-font mt-3 text-4xl font-extrabold tracking-[-.07em] sm:text-6xl">The catalog<span className="text-[#f16a48]">.</span></h1><p className="mt-3 text-sm text-[#a9aab0]">Keep the line current. Your edits go straight to the storefront.</p></div><button onClick={() => setEditing('new')} className="flex min-h-12 items-center justify-center gap-3 bg-[#f16a48] px-5 text-[10px] font-bold uppercase tracking-[.14em] text-[#11131a]" data-testid="button-add-product"><Plus size={16}/> Add product</button></div>
      <div className="mt-9 flex flex-col justify-between gap-4 border-y border-white/10 py-4 sm:flex-row sm:items-center"><div className="flex gap-6"><span className="mono-font text-[10px] uppercase tracking-[.1em] text-[#c7c5bd]">{products.length.toString().padStart(2, '0')} pieces total</span><span className="mono-font text-[10px] uppercase tracking-[.1em] text-[#c7c5bd]">{products.filter(p => p.isActive).length.toString().padStart(2, '0')} live</span></div><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Find a piece..." className="input-dark min-h-10 w-full px-3 text-xs sm:max-w-[260px]" data-testid="input-admin-search"/></div>
      {productsQuery.isLoading ? <div className="mt-5 grid gap-3">{[1,2,3].map(x => <div key={x} className="h-24 animate-pulse bg-[#1c1f28]"/> )}</div>
      : visible.length ? <div className="mt-5 overflow-hidden border border-white/10">{visible.map(p => <article key={p.id} className="grid grid-cols-[64px_1fr_auto] items-center gap-4 border-b border-white/10 bg-[#171a22] p-3 last:border-b-0 sm:grid-cols-[76px_1fr_100px_110px_auto] sm:gap-5 sm:p-4">
        <div className="h-16 w-16 overflow-hidden bg-[#252833]">{p.images[0] ? <img src={asImage(p.images[0])} alt="" className="h-full w-full object-cover"/> : <div className="grid h-full place-items-center mono-font text-[8px] uppercase text-white/50">{p.category}</div>}</div>
        <div className="min-w-0"><p className="truncate text-sm font-semibold">{p.title}</p><p className="mono-font mt-1 text-[9px] uppercase tracking-[.13em] text-[#92949c]">{p.category} · {money(p.priceRwf)}</p><div className="mt-2 flex gap-2">{p.isNew && <span className="rounded-sm bg-[#302b18] px-1.5 py-1 mono-font text-[8px] uppercase text-[#e8d64d]">New</span>}<span className={`px-1.5 py-1 mono-font text-[8px] uppercase ${p.isActive ? 'bg-[#1b3027] text-[#87d4a8]' : 'bg-[#302229] text-[#d2949d]'}`}>{p.isActive ? 'Live' : 'Hidden'}</span></div></div>
        <span className="hidden mono-font text-[10px] text-[#92949c] sm:block">{p.stock === null ? 'Stock —' : `Stock ${p.stock}`}</span>
        <span className="hidden mono-font text-[10px] text-[#92949c] sm:block">{p.sizes.length ? p.sizes.join(' / ') : 'No sizes'}</span>
        <div className="flex flex-col gap-2 sm:flex-row"><button onClick={() => setEditing(p)} className="border border-white/15 px-3 py-2 text-[9px] uppercase tracking-[.1em] hover:border-[#e8d64d]" data-testid={`button-edit-product-${p.id}`}>Edit</button><button disabled={remove.isPending} onClick={() => { if (window.confirm(`Delete “${p.title}” from the catalog?`)) remove.mutate({ id: p.id }, { onSuccess: () => { qc.invalidateQueries({ queryKey: getListAdminProductsQueryKey() }); qc.invalidateQueries({ queryKey: getListProductsQueryKey() }); setNotice('Piece removed from the catalog.'); }, onError: () => setNotice('Could not delete this piece. Try again.') }); }} className="border border-white/15 px-3 py-2 text-[9px] uppercase tracking-[.1em] text-[#d2949d] hover:border-red-400 disabled:opacity-50" data-testid={`button-delete-product-${p.id}`}>Delete</button></div>
      </article>)}</div>
      : <div className="mt-6 border border-dashed border-white/20 p-10 text-center"><p className="mono-font text-[9px] uppercase tracking-[.18em] text-[#f16a48]">Catalog is clear</p><p className="display-font mt-3 text-2xl font-bold">{query ? 'No matches for that search.' : 'Your first piece starts here.'}</p><p className="mt-2 text-sm text-[#a9aab0]">{query ? 'Try a different title or category.' : 'Add a product and it will be ready for the storefront.'}</p>{!query && <button onClick={() => setEditing('new')} className="mt-5 border border-[#f16a48] px-4 py-3 text-[9px] uppercase tracking-[.14em]">Add first product</button>}</div>}
    </div>
    {notice && <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 border border-white/15 bg-[#222630] px-5 py-3 text-xs shadow-xl" role="status" data-testid="status-admin-notice">{notice}</div>}
    {editing && <ProductEditor product={editing === 'new' ? undefined : editing} close={() => setEditing(null)} saved={() => { setNotice('Catalog updated.'); void productsQuery.refetch(); }}/>}
  </main>;
}

function Router() {
  return <Switch><Route path="/" component={Storefront}/><Route path="/admin" component={Admin}/><Route><div className="grid min-h-[100dvh] place-items-center bg-[#11131a] text-[#f0eee5]"><div className="text-center"><p className="mono-font text-[10px] uppercase tracking-[.2em] text-[#f16a48]">404 / wrong turn</p><h1 className="display-font mt-3 text-4xl font-extrabold">Not this block.</h1><Link href="/" className="mt-5 inline-block border border-white/20 px-4 py-3 text-xs">Back to MOBI</Link></div></div></Route></Switch>;
}

function App() {
  return <QueryClientProvider client={queryClient}><WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}><Router/></WouterRouter></QueryClientProvider>;
}

export default App;
