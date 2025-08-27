import React, { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Calendar as CalendarIcon, Clock, MapPin, Phone, Mail, Utensils, Wine, Instagram, Facebook, Video, ArrowRight, ChevronLeft, ChevronRight, Plus, Minus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

// --- CONFIGURACIÓN RÁPIDA ---
const BRAND = {
  name: 'Restaurante Origen',
  phone: '+34 600 000 000',
  email: 'reservas@restorigen.com',
  address: 'Plaza del Sabor 7, 30001 Murcia',
  googleMapsEmbed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d9975.243364010507!2d-1.133!3d37.986!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xd63821f7a0c9c7b%3A0x7f8e!2sMurcia!5e0!3m2!1ses!2ses!4v1710000000000',
  openingHours: [
    { day: 'Lunes', hours: '13:00 – 16:00 / 20:00 – 23:00' },
    { day: 'Martes', hours: '13:00 – 16:00 / 20:00 – 23:00' },
    { day: 'Miércoles', hours: '13:00 – 16:00 / 20:00 – 23:00' },
    { day: 'Jueves', hours: '13:00 – 16:00 / 20:00 – 23:30' },
    { day: 'Viernes', hours: '13:00 – 16:30 / 20:00 – 23:30' },
    { day: 'Sábado', hours: '13:00 – 16:30 / 20:00 – 23:30' },
    { day: 'Domingo', hours: '13:00 – 16:30' },
  ],
}

const HERO_IMAGES = [
  'https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=1600&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1541542684-4a9c5d0520b0?q=80&w=1600&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1544025165-0729b3e0b3f1?q=80&w=1600&auto=format&fit=crop',
]

// Carta de ejemplo (cambia a tu gusto)
const MENU = [
  { id: 'entrantes', title: 'Entrantes', items: [
    { name: 'Ensaladilla de la casa', price: 7.5, desc: 'Con ventresca y AOVE.' },
    { name: 'Croquetas cremosas', price: 8.0, desc: 'Jamón ibérico / boletus.' },
    { name: 'Tartar de atún rojo', price: 16.0, desc: 'Aliño cítrico y sésamo.' },
  ]},
  { id: 'principales', title: 'Principales', items: [
    { name: 'Arroz meloso de sepia', price: 18.0, desc: 'Caldo de roca y alioli suave.' },
    { name: 'Lomo bajo a la brasa', price: 22.0, desc: 'Madura 30 días, patata rota.' },
    { name: 'Bacalao confitado', price: 19.0, desc: 'Pil-pil de lima y verduras.' },
  ]},
  { id: 'postres', title: 'Postres', items: [
    { name: 'Cremoso de chocolate', price: 6.5, desc: '70% cacao, sal en escamas.' },
    { name: 'Tarta de queso al horno', price: 6.5, desc: 'Coulis de frutos rojos.' },
  ]},
  { id: 'bebidas', title: 'Bebidas', items: [
    { name: 'Copa de vino D.O.', price: 3.5, desc: 'Tintos y blancos.' },
    { name: 'Cerveza artesanal', price: 3.0, desc: 'De barril o botella.' },
    { name: 'Refrescos', price: 2.2, desc: 'Varias opciones.' },
  ]},
]

// Pseudo-router / y /reservar (también soporta #/reservar)
function usePath() {
  const [path, setPath] = useState(typeof window !== 'undefined' ? (window.location.hash?.replace('#','/') || window.location.pathname || '/') : '/')
  useEffect(() => {
    const handler = () => setPath(window.location.hash?.replace('#','/') || window.location.pathname || '/')
    window.addEventListener('popstate', handler)
    window.addEventListener('hashchange', handler)
    return () => { window.removeEventListener('popstate', handler); window.removeEventListener('hashchange', handler) }
  }, [])
  const navigate = (to) => {
    if (to === '/') { window.history.pushState({}, '', '/'); window.location.hash = '' } else { window.history.pushState({}, '', to); window.location.hash = to }
    window.dispatchEvent(new Event('popstate'))
  }
  return { path, navigate }
}

export default function RestauranteSPA() {
  const { path, navigate } = usePath()
  return (
    <div className="min-h-screen bg-white text-neutral-900">
      <SiteHeader onReservar={() => navigate('/reservar')} />
      <main className="pt-16">
        <AnimatePresence mode="wait">
          {path.endsWith('/reservar') ? (
            <motion.div key="reservar" initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-20}}>
              <ReservarView onBack={() => navigate('/')} />
            </motion.div>
          ) : (
            <motion.div key="home" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>
              <HomeView onReservar={() => navigate('/reservar')} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  )
}

function SiteHeader({ onReservar }) {
  const [shadow, setShadow] = useState(false)
  useEffect(() => { const onScroll = () => setShadow(window.scrollY > 8); window.addEventListener('scroll', onScroll); return () => window.removeEventListener('scroll', onScroll) }, [])
  return (
    <header className={`fixed top-0 inset-x-0 z-50 transition-shadow bg-white/70 backdrop-blur ${shadow ? 'shadow' : ''}`}>
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="font-bold tracking-wide text-lg flex items-center gap-2">
          <Utensils className="w-5 h-5"/>{BRAND.name}
        </div>
        <nav className="hidden md:flex gap-6 text-sm">
          <a href="#carta" className="hover:opacity-70">Carta</a>
          <a href="#ubicacion" className="hover:opacity-70">Ubicación</a>
          <a href="#horarios" className="hover:opacity-70">Horarios</a>
        </nav>
        <Button onClick={onReservar} className="rounded-2xl px-5">Reservar mesa</Button>
      </div>
    </header>
  )
}

function HomeView({ onReservar }) {
  return (
    <>
      <HeroCarousel onReservar={onReservar} />

      {/* Carta */}
      <section id="carta" className="max-w-6xl mx-auto px-4 py-16">
        <motion.h2 initial={{opacity:0,y:16}} whileInView={{opacity:1,y:0}} viewport={{once:true}} className="text-3xl md:text-4xl font-bold mb-6">Carta</motion.h2>
        <motion.p initial={{opacity:0,y:16}} whileInView={{opacity:1,y:0}} viewport={{once:true}} className="text-neutral-600 mb-10 max-w-2xl">Producto de temporada, brasas y bodega cuidada. Descubre nuestros imprescindibles.</motion.p>
        <MenuTabs menu={MENU} />
      </section>

      {/* Ubicación & Horarios */}
      <section id="ubicacion" className="bg-neutral-50">
        <div className="max-w-6xl mx-auto px-4 py-16 grid lg:grid-cols-2 gap-10 items-start">
          <div className="space-y-4">
            <h3 className="text-2xl md:text-3xl font-bold">Dónde estamos</h3>
            <p className="text-neutral-600 flex items-start gap-2"><MapPin className="w-5 h-5 mt-0.5"/> {BRAND.address}</p>
            <div className="aspect-video w-full overflow-hidden rounded-2xl shadow">
              <iframe title="Mapa" src={BRAND.googleMapsEmbed} width="100%" height="100%" style={{border:0}} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <a className="inline-flex items-center gap-2 text-sm hover:underline" href={`tel:${BRAND.phone}`}><Phone className="w-4 h-4"/>{BRAND.phone}</a>
              <a className="inline-flex items-center gap-2 text-sm hover:underline" href={`mailto:${BRAND.email}`}><Mail className="w-4 h-4"/>{BRAND.email}</a>
            </div>
          </div>

          <div id="horarios" className="space-y-4">
            <h3 className="text-2xl md:text-3xl font-bold">Horarios</h3>
            <ul className="divide-y rounded-2xl overflow-hidden border bg-white">
              {BRAND.openingHours.map((r) => (
                <li key={r.day} className="flex items-center justify-between px-4 py-3">
                  <span className="font-medium">{r.day}</span>
                  <span className="text-neutral-600 flex items-center gap-2"><Clock className="w-4 h-4"/>{r.hours}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2"><Button className="rounded-2xl" onClick={onReservar}>Reservar mesa</Button></div>
          </div>
        </div>
      </section>

      {/* CTA final */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <Card className="rounded-3xl overflow-hidden">
          <CardContent className="p-8 md:p-12 grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h3 className="text-2xl md:text-3xl font-bold mb-3">¿Te esperamos hoy?</h3>
              <p className="text-neutral-600">Elige hora y comensales. Confirmación al instante.</p>
            </div>
            <div className="flex gap-3 md:justify-end">
              <Button className="rounded-2xl" onClick={onReservar}><CalendarIcon className="w-4 h-4 mr-2"/>Reservar mesa</Button>
              <Button variant="outline" className="rounded-2xl" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Ver fotos</Button>
            </div>
          </CardContent>
        </Card>
      </section>
    </>
  )
}

function HeroCarousel({ onReservar }) {
  const [index, setIndex] = useState(0)
  const timerRef = useRef(null)
  useEffect(() => { timerRef.current = setInterval(() => setIndex((i)=> (i+1) % HERO_IMAGES.length), 4000); return () => clearInterval(timerRef.current) }, [])
  const goto = (dir) => setIndex((i)=> (i + dir + HERO_IMAGES.length) % HERO_IMAGES.length)

  return (
    <section className="relative">
      <div className="relative h-[68vh] md:h-[80vh] overflow-hidden">
        <AnimatePresence initial={false} mode="wait">
          <motion.img key={index} src={HERO_IMAGES[index]} alt="Restaurante Origen" className="absolute inset-0 w-full h-full object-cover" initial={{opacity:0, scale:1.05}} animate={{opacity:1, scale:1}} exit={{opacity:0.4, scale:1.02}} transition={{duration:0.8}} />
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
        <div className="relative z-10 h-full max-w-6xl mx-auto px-4 flex items-end pb-12">
          <motion.div initial={{y:20,opacity:0}} animate={{y:0,opacity:1}} transition={{delay:0.2}} className="text-white">
            <h1 className="text-4xl md:text-6xl font-bold drop-shadow mb-3">Cocina de fuego y temporada</h1>
            <p className="max-w-xl text-white/90 mb-6">Sabor auténtico, producto local y bodega cuidada. Vive la experiencia {BRAND.name}.</p>
            <div className="flex gap-3">
              <Button size="lg" className="rounded-2xl" onClick={onReservar}><CalendarIcon className="w-5 h-5 mr-2"/>Reservar</Button>
              <Button size="lg" variant="outline" className="rounded-2xl text-white border-white/80 hover:bg-white/10" onClick={() => document.getElementById('carta')?.scrollIntoView({behavior:'smooth'})}>
                Ver carta <ArrowRight className="w-5 h-5 ml-2"/>
              </Button>
            </div>
          </motion.div>
        </div>
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-between px-3">
          <button aria-label="Anterior" onClick={() => goto(-1)} className="p-2 rounded-full bg-white/70 hover:bg-white shadow"><ChevronLeft className="w-5 h-5"/></button>
          <button aria-label="Siguiente" onClick={() => goto(1)} className="p-2 rounded-full bg-white/70 hover:bg-white shadow"><ChevronRight className="w-5 h-5"/></button>
        </div>
        <div className="absolute bottom-4 inset-x-0 flex justify-center gap-2">
          {HERO_IMAGES.map((_,i)=> (
            <button key={i} onClick={()=> setIndex(i)} className={`h-2 rounded-full transition-all ${i===index ? 'w-8 bg-white' : 'w-2 bg-white/70'}`} />
          ))}
        </div>
      </div>
    </section>
  )
}

function MenuTabs({ menu }) {
  const [active, setActive] = useState(menu[0]?.id || '')
  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1">
        <div className="flex lg:flex-col gap-3">
          {menu.map(sec => (
            <Button key={sec.id} variant={active === sec.id ? 'default' : 'outline'} className="rounded-xl" onClick={()=> setActive(sec.id)}>
              {sec.title}
            </Button>
          ))}
        </div>
      </div>
      <div className="lg:col-span-2">
        {menu.map(sec => (
          <AnimatePresence key={sec.id}>
            {active === sec.id && (
              <motion.div initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-10}}>
                <Card className="shadow-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Wine className="w-5 h-5"/>{sec.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="divide-y">
                      {sec.items.map(item => (
                        <li key={item.name} className="py-3 flex items-start justify-between gap-4">
                          <div>
                            <div className="font-medium">{item.name}</div>
                            <div className="text-sm text-neutral-600">{item.desc}</div>
                          </div>
                          <div className="shrink-0 font-semibold">{formatPrice(item.price)}</div>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        ))}
      </div>
    </div>
  )
}

// =============================
// /reservar — fecha, hora, pax
// =============================
function ReservarView({ onBack }) {
  const today = useMemo(()=> new Date(), [])
  const [monthOffset, setMonthOffset] = useState(0)
  const [selectedDate, setSelectedDate] = useState(null)
  const [selectedTime, setSelectedTime] = useState('')
  const [pax, setPax] = useState(2)
  const [form, setForm] = useState({ name:'', email:'', phone:'' })
  const base = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1)

  const days = useMemo(()=> buildMonthDays(base), [base])
  const timeSlots = useMemo(()=> buildRestaurantTimeSlots(selectedDate), [selectedDate])

  const inc = () => setPax(p => Math.min(12, p+1))
  const dec = () => setPax(p => Math.max(1, p-1))

  const submit = (e) => {
    e.preventDefault()
    if (!selectedDate || !selectedTime) return alert('Elige día y hora disponible.')
    if (!form.name || !form.email || !form.phone) return alert('Completa tus datos.')
    alert(`¡Reserva confirmada!\n${formatDate(selectedDate)} a las ${selectedTime}\nComensales: ${pax}\nA nombre de: ${form.name}`)
    // Integrar aquí tu backend / n8n / Google Calendar / gestor de reservas
  }

  return (
    <section className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-3xl md:text-4xl font-bold">Reservar mesa</h2>
          <p className="text-neutral-600">Elige fecha, hora y número de comensales.</p>
        </div>
        <Button variant="outline" className="rounded-2xl" onClick={onBack}>Volver</Button>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Calendario */}
        <Card className="rounded-3xl">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <button onClick={()=> setMonthOffset(m => m-1)} className="p-2 rounded-xl hover:bg-neutral-100"><ChevronLeft className="w-5 h-5"/></button>
              <span className="text-lg font-semibold">{base.toLocaleString('es-ES', { month:'long', year:'numeric' })}</span>
              <button onClick={()=> setMonthOffset(m => m+1)} className="p-2 rounded-xl hover:bg-neutral-100"><ChevronRight className="w-5 h-5"/></button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-2 text-center text-sm mb-2 text-neutral-600">
              {["L","M","X","J","V","S","D"].map((d)=> (<div key={d} className="py-1">{d}</div>))}
            </div>
            <div className="grid grid-cols-7 gap-2">
              {days.map((d,i)=> (
                <button key={i} disabled={!d || d.date < stripTime(new Date()) || !d.available} onClick={()=> setSelectedDate(d.date)}
                  className={`aspect-square rounded-xl text-sm flex items-center justify-center border transition ${!d? 'invisible' : d.date.toDateString()===selectedDate?.toDateString()? 'bg-black text-white border-black' : d.available? 'bg-white hover:bg-neutral-50 border-neutral-200' : 'bg-neutral-100 text-neutral-400 border-neutral-200'}`}>
                  {d?.date?.getDate?.()}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Horas + Comensales + Formulario */}
        <div className="space-y-6">
          <Card className="rounded-3xl">
            <CardHeader>
              <CardTitle>Turno y hora {selectedDate ? `— ${formatDate(selectedDate)}` : ''}</CardTitle>
            </CardHeader>
            <CardContent>
              {!selectedDate && <p className="text-neutral-600">Selecciona primero un día del calendario.</p>}
              {selectedDate && (
                <div className="flex flex-wrap gap-2">
                  {timeSlots.length ? timeSlots.map((t)=> (
                    <button key={t} onClick={()=> setSelectedTime(t)} className={`px-3 py-2 rounded-xl border text-sm transition ${t===selectedTime? 'bg-black text-white border-black' : 'bg-white hover:bg-neutral-50 border-neutral-200'}`}>{t}</button>
                  )) : <p className="text-neutral-600">No hay mesas este día. Prueba otro.</p>}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="rounded-3xl">
            <CardHeader>
              <CardTitle>Comensales</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <Button variant="outline" className="rounded-xl" onClick={dec}><Minus className="w-4 h-4"/></Button>
                <div className="text-xl font-semibold w-10 text-center">{pax}</div>
                <Button variant="outline" className="rounded-xl" onClick={inc}><Plus className="w-4 h-4"/></Button>
              </div>
              <p className="text-neutral-500 text-sm mt-2">Máximo online: 12. Para grupos grandes, llámanos.</p>
            </CardContent>
          </Card>

          <Card className="rounded-3xl">
            <CardHeader>
              <CardTitle>Tus datos</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={submit} className="grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium mb-1">Nombre</label>
                  <input required type="text" className="w-full rounded-xl border px-3 py-2" value={form.name} onChange={(e)=> setForm({...form, name:e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Correo electrónico</label>
                  <input required type="email" className="w-full rounded-xl border px-3 py-2" value={form.email} onChange={(e)=> setForm({...form, email:e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Teléfono</label>
                  <input required type="tel" className="w-full rounded-xl border px-3 py-2" value={form.phone} onChange={(e)=> setForm({...form, phone:e.target.value})} />
                </div>
                <div className="sm:col-span-2 flex items-center justify-between mt-2">
                  <p className="text-xs text-neutral-500">Al reservar aceptas nuestra <a href="#privacidad" className="underline">política de privacidad</a>.</p>
                  <Button type="submit" className="rounded-2xl"><CalendarIcon className="w-4 h-4 mr-2"/>Confirmar reserva</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="border-t bg-white">
      <div className="max-w-6xl mx-auto px-4 py-10 grid md:grid-cols-3 gap-8">
        <div>
          <div className="font-bold text-lg flex items-center gap-2"><Utensils className="w-5 h-5"/>{BRAND.name}</div>
          <p className="text-neutral-600 mt-2">Producto local, brasas y bodega honesta.</p>
        </div>
        <div className="text-sm">
          <div className="font-semibold mb-2">Legal</div>
          <ul className="space-y-2">
            <li><a id="privacidad" href="#" className="hover:underline">Política de privacidad</a></li>
            <li><a href="#" className="hover:underline">Aviso legal</a></li>
            <li><a href="#" className="hover:underline">Cookies</a></li>
          </ul>
        </div>
        <div className="text-sm">
          <div className="font-semibold mb-2">Síguenos</div>
          <div className="flex gap-3">
            <a href="#" aria-label="Instagram" className="p-2 rounded-xl border hover:bg-neutral-50"><Instagram className="w-4 h-4"/></a>
            <a href="#" aria-label="Facebook" className="p-2 rounded-xl border hover:bg-neutral-50"><Facebook className="w-4 h-4"/></a>
            <a href="#" aria-label="TikTok" className="p-2 rounded-xl border hover:bg-neutral-50"><Video className="w-4 h-4"/></a>
          </div>
        </div>
      </div>
      <div className="border-t py-4 text-center text-xs text-neutral-500">© {new Date().getFullYear()} {BRAND.name}. Todos los derechos reservados.</div>
    </footer>
  )
}

// -------- Helpers ---------
function formatPrice(n){ return n.toLocaleString('es-ES', { style:'currency', currency:'EUR' }) }
function stripTime(d){ return new Date(d.getFullYear(), d.getMonth(), d.getDate()) }
function formatDate(d){ return d.toLocaleDateString('es-ES', { weekday:'long', day:'2-digit', month:'long' }) }
function buildMonthDays(baseDate){
  const y = baseDate.getFullYear(), m = baseDate.getMonth()
  const first = new Date(y, m, 1), last = new Date(y, m+1, 0)
  const startOffset = (first.getDay() + 6) % 7 // L=0 ... D=6
  const days = []
  for (let i=0;i<startOffset;i++) days.push(null)
  for (let d=1; d<=last.getDate(); d++){
    const date = new Date(y, m, d)
    // Ejemplo: abierto todos los días; si quieres cerrar lunes: const isMonday = date.getDay()===1
    const available = true
    days.push({ date, available })
  }
  return days
}
function buildRestaurantTimeSlots(selectedDate){
  if (!selectedDate) return []
  // Slots demo: comidas 13:00-16:00 cada 30' y cenas 20:00-23:00 cada 30'
  const ranges = [ [13, 16], [20, 23] ]
  const out = []
  for (const [start, end] of ranges){
    for (let h=start; h<end; h++){
      for (const m of [0,30]) out.push(`${String(h).padStart(2,'0')}:${m===0?'00':'30'}`)
    }
  }
  // Demo: bloquea algunos huecos para simular ocupación
  return out.filter((_,i)=> i % 6 !== 0)
}
