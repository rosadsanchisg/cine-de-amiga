import React, { useState, useEffect, useRef } from 'react';
import {
  Film,
  Tv,
  BookOpen,
  Star,
  Plus,
  CheckCircle,
  Clock,
  Trash2,
  Edit3,
  X,
  Smile,
  Layers,
  Bookmark,
  Tv2,
  Users,
  Check,
  HelpCircle,
  Share2,
  Settings,
  UserPlus,
  ArrowLeft,
  Send,
  Sparkles,
  Mic
} from 'lucide-react';

// ==========================================
// CONFIGURACIÓN DE FIREBASE Y GLOBALES
// ==========================================
// Si subes a GitHub / Vercel, rellena aquí tus 6 datos reales de Firebase:
const MI_CONFIGURACION_FIREBASE = {
  apiKey: "AIzaSyATeOlfD-H1RD0WiOM71fFSd-S0X2XcOkc",
  authDomain: "cine-de-amigas.firebaseapp.com",
  projectId: "cine-de-amigas",
  storageBucket: "cine-de-amigas.firebasestorage.app",
  messagingSenderId: "160649790641",
  appId: "1:160649790641:web:e27212512397511ed90e90"
};

const firebaseConfig =
  typeof __firebase_config !== 'undefined'
    ? JSON.parse(__firebase_config)
    : MI_CONFIGURACION_FIREBASE;

const appId = typeof __app_id !== 'undefined' ? __app_id : 'cine-de-amigas-app';
const esModoDemoLocal = !firebaseConfig?.apiKey || firebaseConfig.apiKey === 'demo-key';

// DATOS DE EJEMPLO PARA VISTA PREVIA LOCAL
const CATALOGO_DEMO_INICIAL = [
  {
    id: 'demo-1',
    titulo: 'La sociedad de la nieve',
    tipo: 'pelicula',
    year: '2023',
    genero: 'Drama / Aventura',
    director: 'J.A. Bayona',
    plataforma: 'netflix',
    recomendadoPor: 'Rosa',
    sinopsis:
      'En 1972, un vuelo procedente de Uruguay se estrella en un glaciar en los Andes. Solo 29 de sus 45 pasajeros sobreviven al accidente y deberán recurrir a medidas extremas para mantenerse con vida.',
    poster: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=500&q=80',
    vistasPorUsuario: { Rosa: true, Ester: true },
    ocultoPorUsuario: {},
    reviews: [{ id: 'r1', usuario: 'Rosa', nota: 5, comentario: 'Impresionante, prepara pañuelos.' }],
    chat: [{ id: 'c1', usuario: 'Ester', avatar: '✨', comentario: '¡La vi anoche y me encantó!', hora: '21:15' }],
    creadoEn: new Date().toISOString()
  },
  {
    id: 'demo-2',
    titulo: 'La sombra del viento',
    tipo: 'libro',
    year: '2001',
    genero: 'Misterio / Novela histórica',
    director: 'Carlos Ruiz Zafón',
    plataforma: 'lo_tengo',
    recomendadoPor: 'Ester',
    sinopsis:
      'Un amanecer de 1945, un muchacho es conducido por su padre a un misterioso lugar oculto en el corazón de la ciudad vieja: El Cementerio de los Libros Olvidados.',
    poster: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=500&q=80',
    vistasPorUsuario: { Ester: true },
    ocultoPorUsuario: {},
    reviews: [{ id: 'r2', usuario: 'Ester', nota: 5, comentario: 'Lo tengo en papel por si alguna lo quiere.' }],
    chat: [],
    creadoEn: new Date().toISOString()
  },
  {
    id: 'demo-3',
    titulo: 'Exposición Sorolla: En el mar de la luz',
    tipo: 'otro',
    year: 'Este mes',
    genero: 'Exposición / Museo',
    director: '',
    plataforma: 'cine',
    recomendadoPor: 'Susi',
    sinopsis: '¿Os apetece ir juntas este viernes por la tarde y luego tomar algo?',
    poster: 'https://images.unsplash.com/photo-1518998053901-5348d3961a04?w=500&q=80',
    vistasPorUsuario: {},
    ocultoPorUsuario: {},
    reviews: [],
    chat: [{ id: 'c2', usuario: 'Susi', avatar: '🦋', comentario: '¡Yo me apunto seguro!', hora: '18:30' }],
    creadoEn: new Date().toISOString()
  }
];

// PLATAFORMAS DE STREAMING (PELÍCULAS Y SERIES)
const PLATAFORMAS = [
  { id: 'sin_especificar', nombre: '¿Dónde ver? (Elegir)', color: 'bg-slate-700 text-slate-200 border-slate-500' },
  { id: 'netflix', nombre: 'Netflix', color: 'bg-red-600 text-white border-red-500' },
  { id: 'prime', nombre: 'Prime Video', color: 'bg-sky-600 text-white border-sky-400' },
  { id: 'disney', nombre: 'Disney+', color: 'bg-blue-700 text-white border-blue-400' },
  { id: 'hbomax', nombre: 'Max (HBO)', color: 'bg-purple-700 text-white border-purple-400' },
  { id: 'movistar', nombre: 'Movistar+', color: 'bg-cyan-600 text-white border-cyan-400' },
  { id: 'rtve', nombre: 'RTVE Play', color: 'bg-orange-600 text-white border-orange-400' },
  { id: 'appletv', nombre: 'Apple TV+', color: 'bg-slate-800 text-slate-100 border-slate-500' },
  { id: 'filmin', nombre: 'Filmin', color: 'bg-emerald-600 text-white border-emerald-400' },
  { id: 'cine', nombre: 'Cine / Otro', color: 'bg-amber-600 text-white border-amber-400' }
];

// DISPONIBILIDAD PARA LIBROS
const PLATAFORMAS_LIBROS = [
  { id: 'lo_tengo', nombre: 'Lo tengo', color: 'bg-emerald-600 text-white border-emerald-400' },
  { id: 'busquemoslo', nombre: 'Busquémoslo', color: 'bg-amber-600 text-white border-amber-400' }
];

// COLORES PARA AMIGAS
const COLORES_AMIGA = [
  { nombre: 'Rosa', class: 'bg-pink-500' },
  { nombre: 'Púrpura', class: 'bg-purple-500' },
  { nombre: 'Verde', class: 'bg-emerald-500' },
  { nombre: 'Azul', class: 'bg-indigo-500' },
  { nombre: 'Rojo', class: 'bg-rose-500' },
  { nombre: 'Ámbar', class: 'bg-amber-500' },
  { nombre: 'Cian', class: 'bg-cyan-500' },
  { nombre: 'Fucsia', class: 'bg-fuchsia-500' }
];

// AVATARES DISPONIBLES
const AVATARES_DISPONIBLES = ['🌸', '✨', '🥑', '🦋', '🍒', '👑', '🍕', '🐱', '🦄', '⭐', '🎬', '🍷', '🍩', '🚀'];

// INTEGRANTES POR DEFECTO
const AMIGAS_DEFAULT = [
  { nombre: 'Rosa', avatar: '🌸', color: 'bg-pink-500' },
  { nombre: 'Ester', avatar: '✨', color: 'bg-purple-500' },
  { nombre: 'Susi', avatar: '🦋', color: 'bg-indigo-500' },
  { nombre: 'Isa', avatar: '👑', color: 'bg-amber-500' },
  { nombre: 'Gloria', avatar: '🍒', color: 'bg-rose-500' },
  { nombre: 'Elena', avatar: '🥑', color: 'bg-emerald-500' },
  { nombre: 'Luisa', avatar: '🍕', color: 'bg-cyan-500' },
  { nombre: 'Feli', avatar: '🦄', color: 'bg-fuchsia-500' },
  { nombre: 'Her', avatar: '🐱', color: 'bg-pink-600' },
  { nombre: 'Cris', avatar: '⭐', color: 'bg-purple-600' }
];

// FUNCIÓN AUXILIAR PARA TRADUCIR TEXTO AL ESPAÑOL (SINOPSIS / GÉNEROS)
const traducirAlEspanol = async (texto) => {
  if (!texto || texto === 'N/A' || texto.length < 3) return texto;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(
      `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=es&dt=t&q=${encodeURIComponent(texto)}`,
      { signal: controller.signal }
    );
    clearTimeout(timer);
    const data = await res.json();
    if (Array.isArray(data) && Array.isArray(data[0])) {
      return data[0].map((part) => part[0]).join('');
    }
    return texto;
  } catch (e) {
    return texto;
  }
};

// FETCH CON TIMEOUT PARA QUE NUNCA SE QUEDE COLGADO BUSCANDO
const fetchConTimeout = async (url, opciones = {}, ms = 4500) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, { ...opciones, signal: controller.signal });
    clearTimeout(timer);
    return res;
  } catch (err) {
    clearTimeout(timer);
    throw err;
  }
};

export default function App() {
  const fbRef = useRef(null);

  // Autenticación & Perfil activo
  const [user, setUser] = useState(null);
  const [amigaActual, setAmigaActual] = useState(null);

  // Estados Base de Datos
  const [amigas, setAmigas] = useState([]);
  const [catalogo, setCatalogo] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filtros
  const [filtroTipo, setFiltroTipo] = useState('todos');
  const [filtroEstado, setFiltroEstado] = useState('mis_pendientes');
  const [filtroPlataforma, setFiltroPlataforma] = useState('todas');
  const [filtroGenero, setFiltroGenero] = useState('todos');
  const [ordenacion, setOrdenacion] = useState('recientes');

  // Modales
  const [modalBusquedaOpen, setModalBusquedaOpen] = useState(false);
  const [modalDetalle, setModalDetalle] = useState(null);
  const [modalReview, setModalReview] = useState(null);
  const [modalNuevaManual, setModalNuevaManual] = useState(false);
  const [modalAyuda, setModalAyuda] = useState(false);
  const [modalGestionAmigas, setModalGestionAmigas] = useState(false);

  // Formulario Nueva/Editar Amiga
  const [formAmiga, setFormAmiga] = useState({ id: '', nombre: '', avatar: '🌸', color: 'bg-pink-500' });
  const [editandoAmigaId, setEditandoAmigaId] = useState(null);

  // Buscador API Externa
  const [tipoBusquedaAPI, setTipoBusquedaAPI] = useState('audiovisual');
  const [queryAPI, setQueryAPI] = useState('');
  const [resultadosAPI, setResultadosAPI] = useState([]);
  const [loadingAPI, setLoadingAPI] = useState(false);

  // Formulario Manual
  const [formManual, setFormManual] = useState({
    titulo: '',
    tipo: 'pelicula',
    year: '',
    genero: 'Drama',
    director: '',
    temporadas: 1,
    capitulosTotales: 10,
    plataforma: 'sin_especificar',
    sinopsis: '',
    poster: ''
  });

  // Control de novedades vistas por pestaña
  const [ultimaVisitaTipo, setUltimaVisitaTipo] = useState(() => {
    try {
      const guardado = localStorage.getItem('cultura_compartida_visitas');
      return guardado ? JSON.parse(guardado) : { pelicula: 0, serie: 0, libro: 0, otro: 0 };
    } catch {
      return { pelicula: 0, serie: 0, libro: 0, otro: 0 };
    }
  });

  // Reseña
  const [nuevaNota, setNuevaNota] = useState(5);
  const [nuevoComentario, setNuevoComentario] = useState('');

  // Chat en Ficha
  const [mensajeChat, setMensajeChat] = useState('');
  const [chatExpandido, setChatExpandido] = useState(false);

  // Reconocimiento de voz (Dictado)
  const [escuchandoVoz, setEscuchandoVoz] = useState(null); // 'busqueda' | 'chat' | null
  const [avisoVoz, setAvisoVoz] = useState('');
  const reconocimientoVozRef = useRef(null);

  const esRosa = amigaActual?.nombre?.trim().toLowerCase() === 'rosa';

  // DICTADO POR VOZ EN ESPAÑOL
  const iniciarDictadoVoz = (destino) => {
    setAvisoVoz('');
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setAvisoVoz(
        'Este navegador (como el interno de WhatsApp) no activa el micrófono directo. Puedes usar el micrófono de tu teclado o abrir la web en Chrome / Safari.'
      );
      return;
    }

    if (escuchandoVoz === destino && reconocimientoVozRef.current) {
      reconocimientoVozRef.current.stop();
      setEscuchandoVoz(null);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'es-ES';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setEscuchandoVoz(destino);
      };

      recognition.onresult = (event) => {
        const textoDictado = event.results?.[0]?.[0]?.transcript || '';
        const limpio = textoDictado.replace(/\.$/, '').trim();
        if (!limpio) return;

        if (destino === 'busqueda') {
          setQueryAPI(limpio);
          ejecutarBusquedaTexto(limpio);
        } else if (destino === 'chat') {
          setMensajeChat((prev) => (prev ? `${prev} ${limpio}` : limpio));
        }
      };

      recognition.onerror = (err) => {
        setEscuchandoVoz(null);
        if (err?.error === 'not-allowed') {
          setAvisoVoz('Permiso de micrófono denegado. Actívalo en el candado de la barra de direcciones.');
        } else {
          setAvisoVoz('No se pudo captar la voz. Prueba de nuevo o usa el micrófono de tu teclado.');
        }
      };

      recognition.onend = () => {
        setEscuchandoVoz(null);
      };

      reconocimientoVozRef.current = recognition;
      recognition.start();
    } catch (e) {
      setEscuchandoVoz(null);
      setAvisoVoz('No se pudo iniciar el micrófono en este dispositivo.');
    }
  };

  // INTEGRACIÓN NATIVA CON LA TECLA / GESTO "ATRÁS" DEL MÓVIL
  const cerrandoPorPopStateRef = useRef(false);
  const nivelHistorialRef = useRef(0);

  const nivelVistaActual = modalReview
    ? 3
    : modalDetalle || modalNuevaManual || modalBusquedaOpen || modalGestionAmigas || modalAyuda
    ? 2
    : amigaActual
    ? 1
    : 0;

  useEffect(() => {
    if (cerrandoPorPopStateRef.current) {
      cerrandoPorPopStateRef.current = false;
      nivelHistorialRef.current = nivelVistaActual;
      return;
    }

    if (nivelVistaActual > nivelHistorialRef.current) {
      const pasosASubir = nivelVistaActual - nivelHistorialRef.current;
      for (let i = 0; i < pasosASubir; i++) {
        window.history.pushState({ nivelCultura: nivelHistorialRef.current + i + 1 }, '');
      }
    }
    nivelHistorialRef.current = nivelVistaActual;
  }, [nivelVistaActual]);

  useEffect(() => {
    const manejarBotonAtrasMovil = () => {
      cerrandoPorPopStateRef.current = true;

      if (modalReview) {
        setModalReview(null);
      } else if (modalDetalle) {
        setModalDetalle(null);
      } else if (modalNuevaManual) {
        setModalNuevaManual(false);
      } else if (modalBusquedaOpen) {
        setModalBusquedaOpen(false);
      } else if (modalGestionAmigas) {
        setModalGestionAmigas(false);
      } else if (modalAyuda) {
        setModalAyuda(false);
      } else if (amigaActual) {
        setAmigaActual(null);
      }
    };

    window.addEventListener('popstate', manejarBotonAtrasMovil);
    return () => window.removeEventListener('popstate', manejarBotonAtrasMovil);
  }, [
    amigaActual,
    modalDetalle,
    modalBusquedaOpen,
    modalNuevaManual,
    modalReview,
    modalGestionAmigas,
    modalAyuda
  ]);

  // 1. INICIALIZACIÓN AUTH (MODO DEMO LOCAL O FIREBASE REAL)
  useEffect(() => {
    if (esModoDemoLocal) {
      setAmigas(AMIGAS_DEFAULT.map((a, idx) => ({ id: `demo-amiga-${idx}`, ...a })));
      setCatalogo(CATALOGO_DEMO_INICIAL);
      setLoading(false);
      return;
    }

    let unsubscribeAuth = () => {};

    const iniciarFirebaseReal = async () => {
      try {
        const [{ initializeApp }, authMod, fsMod] = await Promise.all([
          import('https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js'),
          import('https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js'),
          import('https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js')
        ]);

        const fbApp = initializeApp(firebaseConfig);
        const fbAuth = authMod.getAuth(fbApp);
        const fbDb = fsMod.getFirestore(fbApp);

        fbRef.current = { auth: fbAuth, db: fbDb, fs: fsMod };

        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await authMod.signInWithCustomToken(fbAuth, __initial_auth_token);
        } else {
          await authMod.signInAnonymously(fbAuth);
        }

        unsubscribeAuth = authMod.onAuthStateChanged(fbAuth, (usr) => setUser(usr));
      } catch (err) {
        console.error('Error iniciando Firebase:', err);
        setAmigas(AMIGAS_DEFAULT.map((a, idx) => ({ id: `demo-amiga-${idx}`, ...a })));
        setCatalogo(CATALOGO_DEMO_INICIAL);
        setLoading(false);
      }
    };

    iniciarFirebaseReal();
    return () => unsubscribeAuth();
  }, []);

  // 2. SINCRONIZACIÓN DE AMIGAS (FIRESTORE CON PROTECCIÓN ANTI-DUPLICADOS)
  useEffect(() => {
    if (esModoDemoLocal || !user || !fbRef.current) return;
    const { db, fs } = fbRef.current;

    const amigasRef = fs.collection(db, 'artifacts', appId, 'public', 'data', 'amigas');

    const unsubscribe = fs.onSnapshot(
      amigasRef,
      async (snapshot) => {
        if (snapshot.empty) {
          for (const amiga of AMIGAS_DEFAULT) {
            const idFijo = amiga.nombre.trim().toLowerCase();
            const docFijoRef = fs.doc(db, 'artifacts', appId, 'public', 'data', 'amigas', idFijo);
            await fs.setDoc(docFijoRef, amiga);
          }
          return;
        }

        const listaUnica = [];
        const nombresVistos = new Set();

        for (const docSnap of snapshot.docs) {
          const data = docSnap.data();
          const claveNombre = (data.nombre || '').trim().toLowerCase();

          if (claveNombre && nombresVistos.has(claveNombre)) {
            fs.deleteDoc(docSnap.ref).catch(() => {});
          } else if (claveNombre) {
            nombresVistos.add(claveNombre);
            listaUnica.push({ id: docSnap.id, ...data });
          }
        }

        setAmigas(listaUnica);
        setAmigaActual((prev) => {
          if (!prev) return null;
          return listaUnica.find((a) => a.id === prev.id || a.nombre === prev.nombre) || null;
        });
      },
      (error) => console.error('Error escuchando amigas:', error)
    );

    return () => unsubscribe();
  }, [user]);

  // 3. SINCRONIZACIÓN DEL CATÁLOGO (FIRESTORE)
  useEffect(() => {
    if (esModoDemoLocal || !user || !fbRef.current) return;
    const { db, fs } = fbRef.current;

    const itemsRef = fs.collection(db, 'artifacts', appId, 'public', 'data', 'peliculas');

    const unsubscribe = fs.onSnapshot(
      itemsRef,
      (snapshot) => {
        const docsData = [];
        snapshot.forEach((docSnap) => {
          docsData.push({ id: docSnap.id, ...docSnap.data() });
        });

        setCatalogo(docsData);
        setLoading(false);

        setModalDetalle((prev) => {
          if (!prev) return null;
          return docsData.find((d) => d.id === prev.id) || null;
        });
      },
      (error) => {
        console.error('Error leyendo Firestore:', error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  // SELECCIONAR PERFIL DE AMIGA ACTIVA
  const seleccionarAmiga = (amiga) => {
    setAmigaActual(amiga);
  };

  // GUARDAR MARCA DE VISITA EN EL DISPOSITIVO POR USUARIA
  const guardarMarcaVisita = (nuevasVisitas) => {
    setUltimaVisitaTipo(nuevasVisitas);
    try {
      if (amigaActual?.nombre) {
        localStorage.setItem(
          `cultura_visitas_${amigaActual.nombre.toLowerCase()}`,
          JSON.stringify(nuevasVisitas)
        );
      }
      localStorage.setItem('cultura_compartida_visitas', JSON.stringify(nuevasVisitas));
    } catch (e) {}
  };

  useEffect(() => {
    if (!amigaActual?.nombre) return;
    try {
      const guardadoUser = localStorage.getItem(
        `cultura_visitas_${amigaActual.nombre.toLowerCase()}`
      );
      if (guardadoUser) {
        setUltimaVisitaTipo(JSON.parse(guardadoUser));
      } else {
        setUltimaVisitaTipo({ pelicula: 0, serie: 0, libro: 0, otro: 0 });
      }
    } catch (e) {}
  }, [amigaActual?.nombre]);

  // GESTIÓN DE INTEGRANTES (AÑADIR / EDITAR / ELIMINAR AMIGA)
  const guardarAmiga = async (e) => {
    e.preventDefault();
    if (!formAmiga.nombre.trim()) return;

    if (esModoDemoLocal || !fbRef.current) {
      if (editandoAmigaId) {
        setAmigas((prev) =>
          prev.map((a) =>
            a.id === editandoAmigaId
              ? { ...a, nombre: formAmiga.nombre.trim(), avatar: formAmiga.avatar, color: formAmiga.color }
              : a
          )
        );
      } else {
        setAmigas((prev) => [
          ...prev,
          { id: Date.now().toString(), nombre: formAmiga.nombre.trim(), avatar: formAmiga.avatar, color: formAmiga.color }
        ]);
      }
      setFormAmiga({ id: '', nombre: '', avatar: '🌸', color: 'bg-pink-500' });
      setEditandoAmigaId(null);
      return;
    }

    if (!user) return;
    const { db, fs } = fbRef.current;
    try {
      const amigasRef = fs.collection(db, 'artifacts', appId, 'public', 'data', 'amigas');

      if (editandoAmigaId) {
        const docRef = fs.doc(db, 'artifacts', appId, 'public', 'data', 'amigas', editandoAmigaId);
        await fs.updateDoc(docRef, {
          nombre: formAmiga.nombre.trim(),
          avatar: formAmiga.avatar,
          color: formAmiga.color
        });
      } else {
        await fs.addDoc(amigasRef, {
          nombre: formAmiga.nombre.trim(),
          avatar: formAmiga.avatar,
          color: formAmiga.color
        });
      }

      setFormAmiga({ id: '', nombre: '', avatar: '🌸', color: 'bg-pink-500' });
      setEditandoAmigaId(null);
    } catch (error) {
      console.error('Error guardando amiga:', error);
    }
  };

  const prepararEdicionAmiga = (amiga) => {
    setEditandoAmigaId(amiga.id);
    setFormAmiga({
      id: amiga.id,
      nombre: amiga.nombre,
      avatar: amiga.avatar || '🌸',
      color: amiga.color || 'bg-pink-500'
    });
  };

  const eliminarAmiga = async (amigaId) => {
    if (esModoDemoLocal || !fbRef.current) {
      setAmigas((prev) => prev.filter((a) => a.id !== amigaId));
      return;
    }
    if (!user) return;
    const { db, fs } = fbRef.current;
    try {
      const docRef = fs.doc(db, 'artifacts', appId, 'public', 'data', 'amigas', amigaId);
      await fs.deleteDoc(docRef);

      if (editandoAmigaId === amigaId) {
        setEditandoAmigaId(null);
        setFormAmiga({ id: '', nombre: '', avatar: '🌸', color: 'bg-pink-500' });
      }
    } catch (error) {
      console.error('Error eliminando amiga:', error);
    }
  };

  // BUSCADOR API EXTERNA (PELIS/SERIES O LIBROS EN ESPAÑOL)
  const buscarSinopsisLibroCompleta = async (tituloLibro, autorLibro = '') => {
    const variantesTitulo = Array.from(
      new Set(
        [
          tituloLibro,
          ...(tituloLibro.includes('/') ? tituloLibro.split('/').map((s) => s.trim()) : []),
          tituloLibro.replace(/\([^)]*\)/g, '').trim()
        ].filter((t) => t && t.length > 1)
      )
    );

    const esTextoDeLibroValido = (texto, tituloArticulo = '') => {
      if (!texto || texto.length < 45) return false;
      const tLow = `${tituloArticulo} ${texto}`.toLowerCase();
      const palabrasLibro = [
        'novela',
        'libro',
        'obra',
        'publicada',
        'publicado',
        'escrita',
        'escrito',
        'autor',
        'trama',
        'protagonista',
        'novel',
        'book',
        'published',
        'written by',
        'story',
        'solmssen'
      ];
      return palabrasLibro.some((p) => tLow.includes(p));
    };

    // 1. Intentar en Wikipedia en español verificando que sea realmente un libro/novela
    for (const varTit of variantesTitulo) {
      const consultasWikiEs = [
        autorLibro && autorLibro !== 'Autor/a' && autorLibro !== 'Autor/a desconocido'
          ? `"${varTit}" ${autorLibro}`
          : `"${varTit}" novela`,
        `"${varTit}" libro`
      ];

      for (const qWiki of consultasWikiEs) {
        try {
          const resSearchWiki = await fetchConTimeout(
            `https://es.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
              qWiki
            )}&format=json&origin=*`,
            {},
            3500
          );
          const dataSearchWiki = await resSearchWiki.json();
          const hits = (dataSearchWiki?.query?.search || []).slice(0, 3);

          for (const hit of hits) {
            const resSummary = await fetchConTimeout(
              `https://es.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(hit.title)}`,
              {},
              3500
            );
            if (!resSummary.ok) continue;
            const dataSummary = await resSummary.json();
            if (esTextoDeLibroValido(dataSummary?.extract, hit.title)) {
              return dataSummary.extract;
            }
          }
        } catch {}
      }
    }

    // 2. Intentar en Wikipedia en inglés verificando que sea la novela/libro y traducir al español
    for (const varTit of variantesTitulo) {
      const consultasWikiEn = [
        autorLibro && autorLibro !== 'Autor/a' && autorLibro !== 'Autor/a desconocido'
          ? `"${varTit}" ${autorLibro}`
          : `"${varTit}" novel`,
        `"${varTit}" book`
      ];

      for (const qWikiEn of consultasWikiEn) {
        try {
          const resSearchEn = await fetchConTimeout(
            `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
              qWikiEn
            )}&format=json&origin=*`,
            {},
            3500
          );
          const dataSearchEn = await resSearchEn.json();
          const hitsEn = (dataSearchEn?.query?.search || []).slice(0, 3);

          for (const hit of hitsEn) {
            const resSummaryEn = await fetchConTimeout(
              `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(hit.title)}`,
              {},
              3500
            );
            if (!resSummaryEn.ok) continue;
            const dataSummaryEn = await resSummaryEn.json();
            if (esTextoDeLibroValido(dataSummaryEn?.extract, hit.title)) {
              return await traducirAlEspanol(dataSummaryEn.extract);
            }
          }
        } catch {}
      }
    }

    // 3. Intentar en Open Library comprobando coincidencia real de título
    for (const varTit of variantesTitulo) {
      try {
        const qOL =
          autorLibro && autorLibro !== 'Autor/a' && autorLibro !== 'Autor/a desconocido'
            ? `${varTit} ${autorLibro}`
            : varTit;
        const resOL = await fetchConTimeout(
          `https://openlibrary.org/search.json?q=${encodeURIComponent(qOL)}&limit=5`,
          {},
          3500
        );
        const dataOL = await resOL.json();
        for (const docItem of dataOL?.docs || []) {
          if (!docItem.key) continue;
          const workRes = await fetchConTimeout(
            `https://openlibrary.org${docItem.key}.json`,
            {},
            3500
          );
          if (!workRes.ok) continue;
          const workData = await workRes.json();
          const rawDesc =
            typeof workData.description === 'string'
              ? workData.description
              : workData.description?.value || '';
          if (rawDesc && rawDesc.trim().length > 25) {
            return await traducirAlEspanol(rawDesc.trim());
          }
        }
      } catch {}
    }

    return '';
  };

  const ejecutarBusquedaTexto = async (textoConsulta) => {
    if (!textoConsulta.trim()) return;

    setLoadingAPI(true);
    try {
      if (tipoBusquedaAPI === 'libro') {
        let itemsGoogle = [];
        const consultaLimpia = textoConsulta.includes('/')
          ? textoConsulta.split('/')[0].trim()
          : textoConsulta.trim();

        const resLibrosEs = await fetchConTimeout(
          `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(consultaLimpia)}&langRestrict=es&maxResults=6`,
          {},
          4500
        ).catch(() => null);
        const dataLibrosEs = resLibrosEs && resLibrosEs.ok ? await resLibrosEs.json() : {};
        if (dataLibrosEs.items && dataLibrosEs.items.length > 0) {
          itemsGoogle = dataLibrosEs.items;
        } else {
          const resLibrosGlobal = await fetchConTimeout(
            `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(consultaLimpia)}&maxResults=6`,
            {},
            4500
          ).catch(() => null);
          const dataLibrosGlobal = resLibrosGlobal && resLibrosGlobal.ok ? await resLibrosGlobal.json() : {};
          itemsGoogle = dataLibrosGlobal.items || [];
        }

        if (itemsGoogle.length > 0) {
          const librosFormateados = await Promise.all(
            itemsGoogle.map(async (vol) => {
              let info = vol.volumeInfo || {};
              const autorTexto = info.authors ? info.authors.join(', ') : '';

              if (!info.description && vol.id) {
                try {
                  const resVolDetalle = await fetchConTimeout(
                    `https://www.googleapis.com/books/v1/volumes/${encodeURIComponent(vol.id)}`,
                    {},
                    3500
                  );
                  if (resVolDetalle.ok) {
                    const dataVolDetalle = await resVolDetalle.json();
                    if (dataVolDetalle?.volumeInfo) {
                      info = { ...info, ...dataVolDetalle.volumeInfo };
                    }
                  }
                } catch {}
              }

              const imagen =
                info.imageLinks?.thumbnail?.replace('http://', 'https://').replace('&edge=curl', '') ||
                info.imageLinks?.smallThumbnail?.replace('http://', 'https://') ||
                'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=500&q=80';

              const snippetLimpio = vol.searchInfo?.textSnippet
                ? vol.searchInfo.textSnippet.replace(/<[^>]+>/g, '').trim()
                : '';

              let descripcionCruda = info.description
                ? info.description.replace(/<[^>]+>/g, '').trim()
                : snippetLimpio;

              let sinopsisTraducida = '';
              if (descripcionCruda && descripcionCruda.length > 20) {
                sinopsisTraducida =
                  info.language && info.language !== 'es'
                    ? await traducirAlEspanol(descripcionCruda)
                    : descripcionCruda;
              }

              if (!sinopsisTraducida || sinopsisTraducida.length < 25) {
                sinopsisTraducida = await buscarSinopsisLibroCompleta(
                  info.title || textoConsulta,
                  autorTexto
                );
              }

              const generoCrudo = info.categories ? info.categories.join(' / ') : 'Novela / Lectura';
              const generoTraducido =
                info.language && info.language !== 'es'
                  ? await traducirAlEspanol(generoCrudo)
                  : generoCrudo;

              return {
                titulo: info.title || textoConsulta,
                tipo: 'libro',
                year: info.publishedDate ? info.publishedDate.slice(0, 4) : '',
                genero: generoTraducido || generoCrudo,
                director: autorTexto || 'Autor/a desconocido',
                temporadas: 0,
                capitulosTotales: info.pageCount || 0,
                plataforma: 'lo_tengo',
                sinopsis: sinopsisTraducida || 'Sin argumento disponible.',
                poster: imagen
              };
            })
          );
          setResultadosAPI(librosFormateados);
        } else {
          const resOpenLib = await fetchConTimeout(
            `https://openlibrary.org/search.json?q=${encodeURIComponent(consultaLimpia)}&limit=5`,
            {},
            4500
          ).catch(() => null);
          const dataOpenLib = resOpenLib && resOpenLib.ok ? await resOpenLib.json() : {};

          if (dataOpenLib.docs && dataOpenLib.docs.length > 0) {
            const librosOpen = await Promise.all(
              dataOpenLib.docs.map(async (docItem) => {
                const autorOL = docItem.author_name ? docItem.author_name.join(', ') : '';
                let sinopsisOL = '';
                if (docItem.key) {
                  try {
                    const workRes = await fetchConTimeout(
                      `https://openlibrary.org${docItem.key}.json`,
                      {},
                      3500
                    );
                    const workData = await workRes.json();
                    const rawDesc =
                      typeof workData.description === 'string'
                        ? workData.description
                        : workData.description?.value || '';
                    if (rawDesc) {
                      sinopsisOL = await traducirAlEspanol(rawDesc);
                    }
                  } catch (e) {}
                }

                if (!sinopsisOL || sinopsisOL.length < 25) {
                  sinopsisOL = await buscarSinopsisLibroCompleta(
                    docItem.title || textoConsulta,
                    autorOL
                  );
                }

                return {
                  titulo: docItem.title || textoConsulta,
                  tipo: 'libro',
                  year: docItem.first_publish_year ? docItem.first_publish_year.toString() : '',
                  genero: 'Lectura',
                  director: autorOL || 'Autor/a desconocido',
                  temporadas: 0,
                  capitulosTotales: docItem.number_of_pages_median || 0,
                  plataforma: 'lo_tengo',
                  sinopsis: sinopsisOL || 'Sin argumento disponible.',
                  poster: docItem.cover_i
                    ? `https://covers.openlibrary.org/b/id/${docItem.cover_i}-L.jpg`
                    : 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=500&q=80'
                };
              })
            );
            setResultadosAPI(librosOpen);
          } else {
            const sinopsisRescate = await buscarSinopsisLibroCompleta(textoConsulta, '');
            setResultadosAPI([
              {
                titulo: textoConsulta,
                tipo: 'libro',
                year: new Date().getFullYear().toString(),
                genero: 'Lectura',
                director: 'Autor/a',
                temporadas: 0,
                capitulosTotales: 0,
                plataforma: 'lo_tengo',
                sinopsis: sinopsisRescate || 'Sin argumento disponible.',
                poster: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=500&q=80'
              }
            ]);
          }
        }
      } else {
        // BÚSQUEDA DE PELÍCULAS Y SERIES (CON RESPALDO EN ESPAÑOL Y SIN CUELGUES)
        let resultadosFinales = [];

        // 1. Consulta rápida en iTunes España (funciona genial para títulos en español)
        try {
          const [resMoviesEs, resSeriesEs] = await Promise.all([
            fetchConTimeout(
              `https://itunes.apple.com/search?term=${encodeURIComponent(textoConsulta)}&country=es&entity=movie&limit=4`,
              {},
              4000
            ).catch(() => null),
            fetchConTimeout(
              `https://itunes.apple.com/search?term=${encodeURIComponent(textoConsulta)}&country=es&entity=tvSeason&limit=4`,
              {},
              4000
            ).catch(() => null)
          ]);

          const dataMovies = resMoviesEs && resMoviesEs.ok ? await resMoviesEs.json() : { results: [] };
          const dataSeries = resSeriesEs && resSeriesEs.ok ? await resSeriesEs.json() : { results: [] };

          const itemsEs = [
            ...(dataMovies.results || []).map((m) => ({
              titulo: m.trackName || textoConsulta,
              tipo: 'pelicula',
              year: m.releaseDate ? m.releaseDate.slice(0, 4) : '',
              genero: m.primaryGenreName || 'Cine',
              director: m.artistName || 'Director/a',
              temporadas: 0,
              capitulosTotales: 0,
              plataforma: 'sin_especificar',
              sinopsis: m.longDescription || m.shortDescription || '',
              poster: m.artworkUrl100
                ? m.artworkUrl100.replace('100x100bb', '600x600bb')
                : 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=500&q=80'
            })),
            ...(dataSeries.results || []).map((s) => ({
              titulo: s.collectionName || s.artistName || textoConsulta,
              tipo: 'serie',
              year: s.releaseDate ? s.releaseDate.slice(0, 4) : '',
              genero: s.primaryGenreName || 'Serie',
              director: s.artistName || 'Creador/a',
              temporadas: 1,
              capitulosTotales: s.trackCount || 10,
              plataforma: 'sin_especificar',
              sinopsis: s.longDescription || s.shortDescription || '',
              poster: s.artworkUrl100
                ? s.artworkUrl100.replace('100x100bb', '600x600bb')
                : 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=500&q=80'
            }))
          ];

          resultadosFinales = itemsEs.slice(0, 5);
        } catch (e) {}

        // 2. Si faltan resultados, completamos con OMDb (con timeout estricto de 4s y traducción de sinopsis)
        if (resultadosFinales.length < 3) {
          try {
            const response = await fetchConTimeout(
              `https://www.omdbapi.com/?apikey=trilogy&s=${encodeURIComponent(textoConsulta)}`,
              {},
              4000
            );
            const data = await response.json();

            if (data.Response === 'True' && Array.isArray(data.Search)) {
              const formateadosOmdb = await Promise.all(
                data.Search.slice(0, 3).map(async (item) => {
                  try {
                    const resDetalle = await fetchConTimeout(
                      `https://www.omdbapi.com/?apikey=trilogy&i=${item.imdbID}&plot=full`,
                      {},
                      3500
                    );
                    const detalle = await resDetalle.json();
                    const esSerie = detalle.Type === 'series';
                    const sinopsisEsp =
                      detalle.Plot && detalle.Plot !== 'N/A'
                        ? await traducirAlEspanol(detalle.Plot)
                        : '';

                    return {
                      titulo: detalle.Title || item.Title,
                      tipo: esSerie ? 'serie' : 'pelicula',
                      year: detalle.Year || item.Year,
                      genero: detalle.Genre && detalle.Genre !== 'N/A' ? detalle.Genre : 'Drama / Comedia',
                      director: detalle.Director && detalle.Director !== 'N/A' ? detalle.Director : 'Desconocido',
                      temporadas: esSerie ? parseInt(detalle.totalSeasons) || 1 : 0,
                      capitulosTotales: esSerie ? (parseInt(detalle.totalSeasons) || 1) * 10 : 0,
                      plataforma: 'sin_especificar',
                      sinopsis: sinopsisEsp,
                      poster:
                        detalle.Poster && detalle.Poster !== 'N/A' && detalle.Poster.startsWith('http')
                          ? detalle.Poster
                          : 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=500&q=80'
                    };
                  } catch {
                    return null;
                  }
                })
              );

              const validosOmdb = formateadosOmdb.filter(Boolean);
              resultadosFinales = [...resultadosFinales, ...validosOmdb].slice(0, 5);
            }
          } catch (e) {}
        }

        // 3. Si sigue sin resultados o falta sinopsis en español, buscamos en Wikipedia en español
        if (resultadosFinales.length === 0) {
          try {
            const resWikiPelis = await fetchConTimeout(
              `https://es.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
                `${textoConsulta} película serie`
              )}&format=json&origin=*`,
              {},
              4000
            );
            const dataWikiPelis = await resWikiPelis.json();
            const hitsWiki = (dataWikiPelis?.query?.search || []).slice(0, 3);

            const desdeWiki = await Promise.all(
              hitsWiki.map(async (hit) => {
                try {
                  const resSum = await fetchConTimeout(
                    `https://es.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(hit.title)}`,
                    {},
                    3500
                  );
                  const sum = await resSum.json();
                  const textoExtract = sum?.extract || '';
                  const esSerieWiki =
                    textoExtract.toLowerCase().includes('serie de televisión') ||
                    textoExtract.toLowerCase().includes('miniserie');
                  const yearMatch = textoExtract.match(/\b(19\d{2}|20\d{2})\b/);

                  return {
                    titulo: sum?.title || hit.title,
                    tipo: esSerieWiki ? 'serie' : 'pelicula',
                    year: yearMatch ? yearMatch[0] : '',
                    genero: esSerieWiki ? 'Serie de TV' : 'Cine Español / Internacional',
                    director: 'Ver ficha',
                    temporadas: esSerieWiki ? 1 : 0,
                    capitulosTotales: esSerieWiki ? 10 : 0,
                    plataforma: 'sin_especificar',
                    sinopsis: textoExtract || `Ficha de "${hit.title}".`,
                    poster:
                      sum?.thumbnail?.source ||
                      'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=500&q=80'
                  };
                } catch {
                  return null;
                }
              })
            );

            resultadosFinales = desdeWiki.filter(Boolean);
          } catch (e) {}
        }

        // 4. Si algún resultado encontrado no trae sinopsis, se la rescatamos de Wikipedia en español
        if (resultadosFinales.length > 0) {
          const conSinopsisCompleta = await Promise.all(
            resultadosFinales.map(async (resItem) => {
              if (resItem.sinopsis && resItem.sinopsis.trim().length > 15) return resItem;
              try {
                const resW = await fetchConTimeout(
                  `https://es.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
                    `${resItem.titulo} ${resItem.tipo === 'serie' ? 'serie' : 'película'}`
                  )}&format=json&origin=*`,
                  {},
                  3000
                );
                const dataW = await resW.json();
                const hit = dataW?.query?.search?.[0];
                if (hit?.title) {
                  const resSum = await fetchConTimeout(
                    `https://es.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(hit.title)}`,
                    {},
                    3000
                  );
                  const sum = await resSum.json();
                  if (sum?.extract) {
                    return { ...resItem, sinopsis: sum.extract };
                  }
                }
              } catch {}
              return { ...resItem, sinopsis: resItem.sinopsis || 'Sin sinopsis disponible.' };
            })
          );
          setResultadosAPI(conSinopsisCompleta);
        } else {
          setResultadosAPI([
            {
              titulo: textoConsulta,
              tipo: 'pelicula',
              year: new Date().getFullYear().toString(),
              genero: 'Cine / Serie',
              director: 'Creador',
              temporadas: 0,
              capitulosTotales: 0,
              plataforma: 'sin_especificar',
              sinopsis: `Añadir "${textoConsulta}" a la lista compartida.`,
              poster: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=500&q=80'
            }
          ]);
        }
      }
    } catch (err) {
      console.error('Error buscando en API:', err);
    } finally {
      setLoadingAPI(false);
    }
  };

  const buscarContenidoAPI = async (e) => {
    e.preventDefault();
    await ejecutarBusquedaTexto(queryAPI);
  };

  // GUARDAR EN FIRESTORE O DEMO LOCAL
  const agregarItemDB = async (nuevoItem) => {
    const itemCompleto = {
      ...nuevoItem,
      recomendadoPor: amigaActual ? amigaActual.nombre : 'Amiga',
      vistasPorUsuario: {},
      ocultoPorUsuario: {},
      progresos: {},
      reviews: [],
      chat: [],
      creadoEn: new Date().toISOString()
    };

    if (esModoDemoLocal || !fbRef.current) {
      setCatalogo((prev) => [{ id: Date.now().toString(), ...itemCompleto }, ...prev]);
      setModalBusquedaOpen(false);
      setModalNuevaManual(false);
      setResultadosAPI([]);
      setQueryAPI('');
      return;
    }

    if (!user) return;
    const { db, fs } = fbRef.current;
    try {
      const itemsRef = fs.collection(db, 'artifacts', appId, 'public', 'data', 'peliculas');
      await fs.addDoc(itemsRef, itemCompleto);
      setModalBusquedaOpen(false);
      setModalNuevaManual(false);
      setResultadosAPI([]);
      setQueryAPI('');
    } catch (error) {
      console.error('Error guardando elemento:', error);
    }
  };

  // OCULTAR / MOSTRAR SUGERENCIA ("NO ME INTERESA" PARTICULAR POR USUARIA)
  const toggleNoMeInteresa = async (item, e) => {
    if (e) e.stopPropagation();
    if (!amigaActual) return;

    const ocultosActuales = item.ocultoPorUsuario || {};
    const estadoPrevio = !!ocultosActuales[amigaActual.nombre];
    const nuevosOcultos = {
      ...ocultosActuales,
      [amigaActual.nombre]: !estadoPrevio
    };

    if (esModoDemoLocal || !fbRef.current) {
      setCatalogo((prev) =>
        prev.map((it) => (it.id === item.id ? { ...it, ocultoPorUsuario: nuevosOcultos } : it))
      );
      if (modalDetalle?.id === item.id) {
        setModalDetalle(null);
      }
      return;
    }

    if (!user) return;
    const { db, fs } = fbRef.current;
    try {
      const docRef = fs.doc(db, 'artifacts', appId, 'public', 'data', 'peliculas', item.id);
      await fs.updateDoc(docRef, { ocultoPorUsuario: nuevosOcultos });
      if (modalDetalle?.id === item.id) {
        setModalDetalle(null);
      }
    } catch (error) {
      console.error('Error ocultando sugerencia:', error);
    }
  };

  // CAMBIAR VISTO / LEÍDO
  const toggleMiEstadoVista = async (item, e) => {
    if (e) e.stopPropagation();
    if (!amigaActual) return;

    const vistasActuales = item.vistasPorUsuario || {};
    const estadoPrevio = !!vistasActuales[amigaActual.nombre];
    const nuevasVistas = {
      ...vistasActuales,
      [amigaActual.nombre]: !estadoPrevio
    };

    if (esModoDemoLocal || !fbRef.current) {
      setCatalogo((prev) => prev.map((it) => (it.id === item.id ? { ...it, vistasPorUsuario: nuevasVistas } : it)));
      if (modalDetalle?.id === item.id) {
        setModalDetalle((prev) => (prev ? { ...prev, vistasPorUsuario: nuevasVistas } : null));
      }
      return;
    }

    if (!user) return;
    const { db, fs } = fbRef.current;
    try {
      const docRef = fs.doc(db, 'artifacts', appId, 'public', 'data', 'peliculas', item.id);
      await fs.updateDoc(docRef, { vistasPorUsuario: nuevasVistas });

      if (modalDetalle?.id === item.id) {
        setModalDetalle((prev) => (prev ? { ...prev, vistasPorUsuario: nuevasVistas } : null));
      }
    } catch (error) {
      console.error('Error cambiando estado visto:', error);
    }
  };

  // RESCATAR O EDITAR ARGUMENTO DE UN LIBRO YA GUARDADO
  const [buscandoArgumentoDetalle, setBuscandoArgumentoDetalle] = useState(false);
  const [editandoSinopsisDetalle, setEditandoSinopsisDetalle] = useState(false);
  const [textoSinopsisEditada, setTextoSinopsisEditada] = useState('');

  const guardarSinopsisEditadaEnFicha = async (item) => {
    if (!item) return;
    const nuevaSinopsis = textoSinopsisEditada.trim() || 'Sin argumento disponible.';
    try {
      if (esModoDemoLocal || !fbRef.current) {
        setCatalogo((prev) =>
          prev.map((it) => (it.id === item.id ? { ...it, sinopsis: nuevaSinopsis } : it))
        );
        setModalDetalle((prev) => (prev ? { ...prev, sinopsis: nuevaSinopsis } : null));
      } else if (user) {
        const { db, fs } = fbRef.current;
        const docRef = fs.doc(db, 'artifacts', appId, 'public', 'data', 'peliculas', item.id);
        await fs.updateDoc(docRef, { sinopsis: nuevaSinopsis });
        setModalDetalle((prev) => (prev ? { ...prev, sinopsis: nuevaSinopsis } : null));
      }
      setEditandoSinopsisDetalle(false);
    } catch (e) {
      console.error('Error guardando sinopsis editada:', e);
    }
  };

  const completarArgumentoEnFicha = async (item) => {
    if (!item || buscandoArgumentoDetalle) return;
    setBuscandoArgumentoDetalle(true);
    try {
      const nuevoArgumento = await buscarSinopsisLibroCompleta(item.titulo, item.director || '');
      const textoFinal =
        nuevoArgumento ||
        'No se encontró el argumento automático para este libro. Pulsa "Editar" para escribirlo o pegarlo.';

      if (esModoDemoLocal || !fbRef.current) {
        setCatalogo((prev) =>
          prev.map((it) => (it.id === item.id ? { ...it, sinopsis: textoFinal } : it))
        );
        setModalDetalle((prev) => (prev ? { ...prev, sinopsis: textoFinal } : null));
      } else if (user) {
        const { db, fs } = fbRef.current;
        const docRef = fs.doc(db, 'artifacts', appId, 'public', 'data', 'peliculas', item.id);
        await fs.updateDoc(docRef, { sinopsis: textoFinal });
        setModalDetalle((prev) => (prev ? { ...prev, sinopsis: textoFinal } : null));
      }
    } catch (e) {
      console.error('Error completando argumento:', e);
    } finally {
      setBuscandoArgumentoDetalle(false);
    }
  };

  // GUARDAR RESEÑA Y NOTA
  const guardarResena = async (e) => {
    e.preventDefault();
    if (!modalReview || !amigaActual) return;

    const reviewObj = {
      id: Date.now().toString(),
      usuario: amigaActual.nombre,
      nota: Number(nuevaNota),
      comentario: nuevoComentario,
      fecha: new Date().toISOString().split('T')[0]
    };

    const reviewsExistentes = modalReview.reviews || [];
    const reviewsFiltradas = reviewsExistentes.filter((r) => r.usuario !== amigaActual.nombre);
    const reviewsActualizadas = [...reviewsFiltradas, reviewObj];

    if (esModoDemoLocal || !fbRef.current) {
      setCatalogo((prev) => prev.map((it) => (it.id === modalReview.id ? { ...it, reviews: reviewsActualizadas } : it)));
      setModalReview(null);
      setNuevoComentario('');
      setNuevaNota(5);
      return;
    }

    if (!user) return;
    const { db, fs } = fbRef.current;
    try {
      const docRef = fs.doc(db, 'artifacts', appId, 'public', 'data', 'peliculas', modalReview.id);
      await fs.updateDoc(docRef, { reviews: reviewsActualizadas });
      setModalReview(null);
      setNuevoComentario('');
      setNuevaNota(5);
    } catch (error) {
      console.error('Error guardando reseña:', error);
    }
  };

  // ENVIAR MENSAJE AL CHAT DE LA FICHA
  const enviarMensajeChat = async (e) => {
    e.preventDefault();
    if (!modalDetalle || !amigaActual || !mensajeChat.trim()) return;

    const ahora = new Date();
    const horaStr = ahora.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const nuevoMsg = {
      id: Date.now().toString(),
      usuario: amigaActual.nombre,
      avatar: amigaActual.avatar || '🌸',
      comentario: mensajeChat.trim(),
      hora: horaStr
    };

    const chatActual = modalDetalle.chat || [];
    const chatActualizado = [...chatActual, nuevoMsg];

    if (esModoDemoLocal || !fbRef.current) {
      setCatalogo((prev) => prev.map((it) => (it.id === modalDetalle.id ? { ...it, chat: chatActualizado } : it)));
      setModalDetalle((prev) => (prev ? { ...prev, chat: chatActualizado } : null));
      setMensajeChat('');
      return;
    }

    if (!user) return;
    const { db, fs } = fbRef.current;
    try {
      const docRef = fs.doc(db, 'artifacts', appId, 'public', 'data', 'peliculas', modalDetalle.id);
      await fs.updateDoc(docRef, { chat: chatActualizado });
      setMensajeChat('');
    } catch (error) {
      console.error('Error enviando mensaje al chat:', error);
    }
  };

  // BORRAR MENSAJE DEL CHAT (SOLO ROSA)
  const eliminarMensajeChat = async (msgId, esReview = false) => {
    if (!modalDetalle || !esRosa) return;

    if (esModoDemoLocal || !fbRef.current) {
      if (esReview) {
        const filtradas = (modalDetalle.reviews || []).filter((r) => r.id !== msgId);
        setCatalogo((prev) => prev.map((it) => (it.id === modalDetalle.id ? { ...it, reviews: filtradas } : it)));
        setModalDetalle((prev) => (prev ? { ...prev, reviews: filtradas } : null));
      } else {
        const filtrados = (modalDetalle.chat || []).filter((m) => m.id !== msgId);
        setCatalogo((prev) => prev.map((it) => (it.id === modalDetalle.id ? { ...it, chat: filtrados } : it)));
        setModalDetalle((prev) => (prev ? { ...prev, chat: filtrados } : null));
      }
      return;
    }

    if (!user) return;
    const { db, fs } = fbRef.current;
    try {
      const docRef = fs.doc(db, 'artifacts', appId, 'public', 'data', 'peliculas', modalDetalle.id);
      if (esReview) {
        const filtradas = (modalDetalle.reviews || []).filter((r) => r.id !== msgId);
        await fs.updateDoc(docRef, { reviews: filtradas });
      } else {
        const filtrados = (modalDetalle.chat || []).filter((m) => m.id !== msgId);
        await fs.updateDoc(docRef, { chat: filtrados });
      }
    } catch (error) {
      console.error('Error eliminando mensaje:', error);
    }
  };

  // VACIAR TODO EL CHAT (SOLO ROSA)
  const vaciarTodoElChat = async () => {
    if (!modalDetalle || !esRosa) return;
    if (esModoDemoLocal || !fbRef.current) {
      setCatalogo((prev) => prev.map((it) => (it.id === modalDetalle.id ? { ...it, chat: [] } : it)));
      setModalDetalle((prev) => (prev ? { ...prev, chat: [] } : null));
      return;
    }
    if (!user) return;
    const { db, fs } = fbRef.current;
    try {
      const docRef = fs.doc(db, 'artifacts', appId, 'public', 'data', 'peliculas', modalDetalle.id);
      await fs.updateDoc(docRef, { chat: [] });
    } catch (error) {
      console.error('Error vaciando chat:', error);
    }
  };

  // ELIMINAR TÍTULO INDIVIDUAL
  const eliminarItem = async (itemId, e) => {
    if (e) e.stopPropagation();
    if (esModoDemoLocal || !fbRef.current) {
      setCatalogo((prev) => prev.filter((it) => it.id !== itemId));
      if (modalDetalle?.id === itemId) setModalDetalle(null);
      return;
    }
    if (!user) return;
    const { db, fs } = fbRef.current;
    try {
      const docRef = fs.doc(db, 'artifacts', appId, 'public', 'data', 'peliculas', itemId);
      await fs.deleteDoc(docRef);
      if (modalDetalle?.id === itemId) setModalDetalle(null);
    } catch (error) {
      console.error('Error eliminando:', error);
    }
  };

  const calcularPromedio = (reviews = []) => {
    if (reviews.length === 0) return 0;
    const suma = reviews.reduce((acc, curr) => acc + curr.nota, 0);
    return (suma / reviews.length).toFixed(1);
  };

  const getPlataformaInfo = (platId, tipo = 'pelicula') => {
    if (tipo === 'libro') {
      return PLATAFORMAS_LIBROS.find((p) => p.id === platId) || PLATAFORMAS_LIBROS[0];
    }
    return PLATAFORMAS.find((p) => p.id === platId) || PLATAFORMAS[0];
  };

  const miNombre = amigaActual?.nombre;

  const contarVistasAmiga = (item, nombre) => {
    return !!(item.vistasPorUsuario && item.vistasPorUsuario[nombre]);
  };

  const estaOcultoParaAmiga = (item, nombre) => {
    return !!(item.ocultoPorUsuario && item.ocultoPorUsuario[nombre]);
  };

  const totalVistasGrupo = (item) => {
    if (!item.vistasPorUsuario) return 0;
    return Object.values(item.vistasPorUsuario).filter(Boolean).length;
  };

  // Detectar si una pestaña tiene elementos nuevos que esta usuaria aún no ha entrado a ver
  const hayNovedadEnTipo = (tipo) => {
    const ultimoVisto = ultimaVisitaTipo[tipo] || 0;
    return catalogo.some((item) => {
      if (item.tipo !== tipo) return false;
      if (miNombre && estaOcultoParaAmiga(item, miNombre)) return false;
      const fechaCreacion = item.creadoEn ? new Date(item.creadoEn).getTime() : 0;
      return fechaCreacion > ultimoVisto;
    });
  };

  const seleccionarPestanaTipo = (nuevoTipo) => {
    setFiltroTipo(nuevoTipo);
    setFiltroPlataforma('todas');
    if (nuevoTipo !== 'todos') {
      guardarMarcaVisita({
        ...ultimaVisitaTipo,
        [nuevoTipo]: Date.now()
      });
    }
  };

  // ==========================================
  // PANTALLA DE PORTADA INICIAL
  // ==========================================
  if (!amigaActual) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-4 sm:p-8 relative overflow-hidden">
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-rose-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-xl w-full bg-slate-900/90 border border-rose-900/40 rounded-3xl p-6 sm:p-10 shadow-2xl text-center space-y-6 relative z-10 backdrop-blur-md">
          <div className="inline-flex p-4 bg-gradient-to-tr from-rose-500 to-purple-600 rounded-3xl shadow-xl shadow-rose-500/30 text-white mx-auto">
            <Sparkles className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl sm:text-4xl font-black bg-gradient-to-r from-rose-300 via-pink-200 to-purple-300 bg-clip-text text-transparent">
              Cultura compartida ✨
            </h1>
            <p className="text-sm sm:text-base text-slate-300 font-medium">
              ¿Quién entra hoy?
            </p>
            <p className="text-xs text-slate-400">
              Toca tu nombre para entrar a vuestro espacio de cine, series, libros y planes culturales
            </p>
          </div>

          {amigas.length === 0 ? (
            <div className="py-8 flex flex-col items-center space-y-3">
              <div className="w-8 h-8 border-4 border-rose-500/30 border-t-rose-500 rounded-full animate-spin" />
              <p className="text-xs text-slate-400">Cargando perfiles del grupo...</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
              {amigas.map((amiga) => (
                <button
                  key={amiga.id}
                  onClick={() => seleccionarAmiga(amiga)}
                  className="group flex flex-col items-center justify-center p-4 bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 hover:border-rose-500/60 rounded-2xl transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-rose-500/15 space-y-2"
                >
                  <span
                    className={`w-12 h-12 rounded-2xl ${
                      amiga.color || 'bg-rose-500'
                    } flex items-center justify-center text-2xl shadow-md group-hover:scale-110 transition`}
                  >
                    {amiga.avatar || '🌸'}
                  </span>
                  <span className="font-bold text-sm text-white group-hover:text-rose-300 transition">
                    {amiga.nombre}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // FILTRADO DE CATÁLOGO
  const generosDisponibles = Array.from(
    new Set(catalogo.flatMap((p) => p.genero?.split('/') || []))
  )
    .map((g) => g.trim())
    .filter(Boolean);

  const catalogoFiltrado = catalogo
    .filter((item) => {
      const ocultoParaMi = miNombre ? estaOcultoParaAmiga(item, miNombre) : false;

      if (filtroEstado === 'no_me_interesa') {
        if (!ocultoParaMi) return false;
      } else {
        if (ocultoParaMi) return false;
      }

      if (filtroTipo === 'pelicula' && item.tipo !== 'pelicula') return false;
      if (filtroTipo === 'serie' && item.tipo !== 'serie') return false;
      if (filtroTipo === 'libro' && item.tipo !== 'libro') return false;
      if (filtroTipo === 'otro' && item.tipo !== 'otro') return false;

      if (
        (filtroTipo === 'pelicula' || filtroTipo === 'serie') &&
        filtroPlataforma !== 'todas' &&
        item.plataforma !== filtroPlataforma
      ) {
        return false;
      }

      const yoLaVi = miNombre ? contarVistasAmiga(item, miNombre) : false;
      const cuantasLaVieron = totalVistasGrupo(item);

      if (filtroTipo !== 'otro' && filtroEstado !== 'no_me_interesa') {
        if (filtroEstado === 'mis_pendientes' && yoLaVi) return false;
        if (filtroEstado === 'mis_vistas' && !yoLaVi) return false;
        if (filtroEstado === 'nadie_ha_visto' && cuantasLaVieron > 0) return false;
        if (filtroEstado === 'todas_vistas' && cuantasLaVieron < amigas.length) return false;
      }

      if (filtroGenero !== 'todos' && (!item.genero || !item.genero.includes(filtroGenero))) return false;

      return true;
    })
    .sort((a, b) => {
      if (ordenacion === 'nota') return calcularPromedio(b.reviews) - calcularPromedio(a.reviews);
      return new Date(b.creadoEn || 0) - new Date(a.creadoEn || 0);
    });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-rose-500 selection:text-white pb-16">
      {/* HEADER LIMPIO */}
      <header className="relative bg-gradient-to-r from-rose-950 via-purple-950 to-slate-900 border-b border-rose-900/30 sticky top-0 z-30 backdrop-blur-md bg-opacity-95 shadow-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-gradient-to-tr from-rose-500 to-purple-600 rounded-2xl shadow-lg shadow-rose-500/20 text-white">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-black bg-gradient-to-r from-rose-300 via-pink-200 to-purple-300 bg-clip-text text-transparent tracking-tight">
                  Cultura compartida ✨
                </h1>
                <p className="text-[11px] text-rose-300/70 font-medium">
                  Hola, <strong className="text-rose-200">{amigaActual?.avatar} {amigaActual?.nombre}</strong>
                </p>
              </div>
            </div>

            {/* Acciones Header */}
            <div className="flex items-center gap-2.5">
              {esRosa && (
                <button
                  onClick={() => setModalGestionAmigas(true)}
                  title="Añadir o editar amigas (Solo Rosa)"
                  className="p-2.5 bg-purple-900/50 hover:bg-purple-800 text-purple-200 rounded-xl border border-purple-500/30 text-xs flex items-center gap-1.5 transition"
                >
                  <UserPlus className="w-4 h-4" />
                  <span className="hidden sm:inline font-bold">Amigas</span>
                </button>
              )}

              <button
                onClick={() => {
                  if (filtroTipo === 'otro') {
                    setFormManual({
                      titulo: '',
                      tipo: 'otro',
                      year: '',
                      genero: 'Exposición / Concierto',
                      director: '',
                      temporadas: 0,
                      capitulosTotales: 0,
                      plataforma: 'cine',
                      sinopsis: '',
                      poster: ''
                    });
                    setModalNuevaManual(true);
                  } else {
                    setTipoBusquedaAPI(filtroTipo === 'libro' ? 'libro' : 'audiovisual');
                    setModalBusquedaOpen(true);
                  }
                }}
                className="flex items-center justify-center space-x-2 px-5 py-2.5 sm:px-6 sm:py-3 bg-gradient-to-r from-rose-500 via-pink-600 to-purple-600 hover:from-rose-400 hover:to-purple-500 text-white font-black rounded-2xl shadow-xl shadow-rose-500/30 ring-2 ring-rose-300/30 transition transform hover:-translate-y-0.5 text-xs sm:text-sm"
              >
                <Plus className="w-5 h-5" />
                <span>Nueva sugerencia</span>
              </button>

              <button
                onClick={() => setModalAyuda(true)}
                title="¿Cómo funciona?"
                className="p-2.5 bg-slate-800 hover:bg-slate-700 text-purple-300 rounded-xl border border-purple-500/30 text-xs flex items-center transition"
              >
                <HelpCircle className="w-4 h-4 text-purple-400" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* CONTENIDO PRINCIPAL */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* BARRA DE FILTROS */}
        <section className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 shadow-xl space-y-4">
          {/* Fila 1: LOS 4 APARTADOS PRINCIPALES PRIMERO */}
          <div className="flex items-center bg-slate-800/90 p-1.5 rounded-2xl border border-slate-700 w-full justify-start sm:justify-center overflow-x-auto gap-1.5">
            {[
              { id: 'todos', label: 'Todo', icon: Layers, tieneNovedad: false },
              { id: 'pelicula', label: 'Películas', icon: Film, tieneNovedad: hayNovedadEnTipo('pelicula') },
              { id: 'serie', label: 'Series', icon: Tv, tieneNovedad: hayNovedadEnTipo('serie') },
              { id: 'libro', label: 'Libros', icon: BookOpen, tieneNovedad: hayNovedadEnTipo('libro') },
              { id: 'otro', label: 'Otros', icon: Sparkles, tieneNovedad: hayNovedadEnTipo('otro') }
            ].map((t) => {
              const Icon = t.icon;
              const activa = filtroTipo === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => seleccionarPestanaTipo(t.id)}
                  className={`relative flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
                    activa
                      ? 'bg-gradient-to-r from-rose-500 to-purple-600 text-white shadow-md'
                      : t.tieneNovedad
                      ? 'bg-amber-500/20 text-amber-200 border border-amber-400/60 shadow-sm shadow-amber-500/20 animate-pulse'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{t.label}</span>
                  {t.tieneNovedad && !activa && (
                    <span className="ml-1 inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-black bg-amber-400 text-slate-950">
                      ¡Nuevo!
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Fila 2: Desplegable "¿Dónde ver?" (SOLO cuando entramos en Películas o Series) */}
          {(filtroTipo === 'pelicula' || filtroTipo === 'serie') && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
              <label
                htmlFor="selector-donde-ver"
                className="text-xs font-bold text-purple-300 flex items-center gap-1.5"
              >
                <Tv2 className="w-4 h-4 text-purple-400" />
                <span>¿Dónde ver?</span>
              </label>

              <select
                id="selector-donde-ver"
                value={filtroPlataforma}
                onChange={(e) => setFiltroPlataforma(e.target.value)}
                className="flex-1 sm:flex-initial sm:min-w-[230px] bg-slate-800 text-white text-xs font-bold rounded-xl px-3.5 py-2 border border-purple-500/40 focus:outline-none focus:border-rose-500 shadow-sm"
              >
                <option value="todas">📺 Todas las plataformas</option>
                {PLATAFORMAS.map((plat) => (
                  <option key={plat.id} value={plat.id}>
                    {plat.id === 'sin_especificar' ? '❓ Sin indicar aún' : plat.nombre}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Fila 3: Estados personales */}
          <div className="flex flex-col lg:flex-row gap-3 items-center justify-between pt-1 border-t border-slate-800/80">
            {filtroTipo !== 'otro' ? (
              <div className="flex flex-wrap items-center justify-center gap-1.5 w-full lg:w-auto">
                {[
                  { id: 'mis_pendientes', label: `Pendientes (${amigaActual?.nombre || 'Yo'})`, icon: Clock },
                  {
                    id: 'mis_vistas',
                    label: filtroTipo === 'libro' ? 'Mis Leídos' : 'Mis Vistas',
                    icon: CheckCircle
                  },
                  { id: 'todas', label: 'Todas las del Grupo', icon: Bookmark },
                  {
                    id: 'nadie_ha_visto',
                    label: filtroTipo === 'libro' ? 'Nadie ha leído' : 'Nadie ha visto',
                    icon: Users
                  },
                  { id: 'no_me_interesa', label: 'Ocultas por mí', icon: X }
                ].map((tab) => {
                  const Icon = tab.icon;
                  const isActive = filtroEstado === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setFiltroEstado(tab.id)}
                      className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                        isActive
                          ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                          : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setFiltroEstado('mis_pendientes')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                    filtroEstado !== 'no_me_interesa'
                      ? 'bg-purple-600 text-white'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  Planes activos
                </button>
                <button
                  onClick={() => setFiltroEstado('no_me_interesa')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                    filtroEstado === 'no_me_interesa'
                      ? 'bg-purple-600 text-white'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  Ocultos por mí
                </button>
              </div>
            )}

            <div className="flex items-center space-x-2 w-full lg:w-auto justify-end">
              {filtroTipo !== 'otro' && (
                <>
                  <select
                    value={filtroGenero}
                    onChange={(e) => setFiltroGenero(e.target.value)}
                    className="bg-slate-800 text-slate-300 text-xs rounded-xl px-2.5 py-1.5 border border-slate-700 focus:outline-none"
                  >
                    <option value="todos">Todos Géneros</option>
                    {generosDisponibles.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>

                  <select
                    value={ordenacion}
                    onChange={(e) => setOrdenacion(e.target.value)}
                    className="bg-slate-800 text-slate-300 text-xs rounded-xl px-2.5 py-1.5 border border-slate-700 focus:outline-none"
                  >
                    <option value="recientes">Recientes</option>
                    <option value="nota">Mejor Nota</option>
                  </select>
                </>
              )}
            </div>
          </div>
        </section>

        {/* CATÁLOGO EN GRID DE TARJETAS */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <div className="w-10 h-10 border-4 border-rose-500/30 border-t-rose-500 rounded-full animate-spin"></div>
            <p className="text-slate-400 text-sm">Cargando biblioteca del grupo...</p>
          </div>
        ) : catalogoFiltrado.length === 0 ? (
          <div className="text-center py-16 bg-slate-900/50 rounded-3xl border border-slate-800 p-8 space-y-3">
            <Smile className="w-12 h-12 text-slate-500 mx-auto" />
            <h3 className="text-lg font-bold text-slate-300">
              {filtroEstado === 'no_me_interesa'
                ? 'No tienes sugerencias ocultas'
                : filtroTipo === 'otro'
                ? 'Aún no hay exposiciones, conciertos ni otros planes propuestos'
                : 'No hay sugerencias en esta vista'}
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              {filtroEstado === 'no_me_interesa'
                ? 'Aquí aparecerán las sugerencias que marques como "No me interesa" por si algún día quieres recuperarlas.'
                : 'Prueba a cambiar los filtros de arriba o pulsa "Nueva sugerencia" para proponer algo al grupo.'}
            </p>
            {filtroEstado !== 'no_me_interesa' && (
              <button
                onClick={() => {
                  if (filtroTipo === 'otro') {
                    setFormManual({
                      titulo: '',
                      tipo: 'otro',
                      year: '',
                      genero: 'Exposición / Concierto',
                      director: '',
                      temporadas: 0,
                      capitulosTotales: 0,
                      plataforma: 'cine',
                      sinopsis: '',
                      poster: ''
                    });
                    setModalNuevaManual(true);
                  } else {
                    setTipoBusquedaAPI(filtroTipo === 'libro' ? 'libro' : 'audiovisual');
                    setModalBusquedaOpen(true);
                  }
                }}
                className="inline-flex items-center space-x-2 px-5 py-2.5 mt-2 bg-gradient-to-r from-rose-500 to-purple-600 text-white font-bold rounded-xl shadow-md text-xs"
              >
                <Plus className="w-4 h-4" />
                <span>Nueva sugerencia</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-5">
            {catalogoFiltrado.map((item) => {
              const promedio = calcularPromedio(item.reviews);
              const numReviews = item.reviews?.length || 0;
              const yoLaVi = miNombre ? contarVistasAmiga(item, miNombre) : false;
              const ocultoParaMi = miNombre ? estaOcultoParaAmiga(item, miNombre) : false;
              const cuantasLaVieron = totalVistasGrupo(item);
              const esSerie = item.tipo === 'serie';
              const esLibro = item.tipo === 'libro';
              const esOtro = item.tipo === 'otro';
              const platInfo = getPlataformaInfo(item.plataforma, item.tipo);
              const totalMensajes = (item.chat?.length || 0) + (item.reviews?.length || 0);

              return (
                <div
                  key={item.id}
                  onClick={() => {
                    setChatExpandido(false);
                    setEditandoSinopsisDetalle(false);
                    setModalDetalle(item);
                  }}
                  className="group relative bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 hover:border-rose-500/50 transition-all duration-300 hover:shadow-xl hover:shadow-rose-500/10 cursor-pointer flex flex-col justify-between"
                >
                  {/* PÓSTER / PORTADA */}
                  <div className="relative aspect-[2/3] overflow-hidden bg-slate-800">
                    <img
                      src={item.poster}
                      alt={item.titulo}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      onError={(e) => {
                        e.target.src = esOtro
                          ? 'https://images.unsplash.com/photo-1518998053901-5348d3961a04?w=500&q=80'
                          : 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=500&q=80';
                      }}
                    />

                    {esOtro ? (
                      <span className="absolute top-2 left-2 text-[10px] font-bold px-2.5 py-0.5 rounded-md backdrop-blur-md border shadow-md bg-fuchsia-700/90 text-white border-fuchsia-400">
                        ✨ Cultura / Plan
                      </span>
                    ) : item.plataforma && item.plataforma !== 'sin_especificar' ? (
                      <span
                        className={`absolute top-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded-md backdrop-blur-md border shadow-md ${platInfo.color}`}
                      >
                        {platInfo.nombre}
                      </span>
                    ) : null}

                    <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-transparent p-2.5 pt-8 flex items-end justify-between">
                      {esOtro ? (
                        <div className="flex items-center space-x-1 text-fuchsia-300 text-xs font-bold">
                          <span>💬 {totalMensajes}</span>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-1 text-amber-400 text-xs font-bold">
                          <Star className="w-3.5 h-3.5 fill-amber-400" />
                          <span>{promedio > 0 ? promedio : '-'}</span>
                          <span className="text-[10px] text-slate-400">({numReviews})</span>
                        </div>
                      )}

                      <span className="text-[10px] text-rose-300 bg-rose-950/90 px-2 py-0.5 rounded-full border border-rose-800/40 truncate max-w-[85px]">
                        {item.recomendadoPor}
                      </span>
                    </div>
                  </div>

                  {/* INFO Y BOTONES */}
                  <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-[10px] text-slate-400 mb-0.5">
                        <span className="font-semibold text-purple-400">
                          {esOtro
                            ? '✨ Otros / Plan'
                            : esLibro
                            ? '📚 Libro'
                            : esSerie
                            ? `📺 Serie • ${item.temporadas || 1} Temp`
                            : '🎬 Película'}
                        </span>
                        <span>{item.year}</span>
                      </div>

                      <h3 className="font-bold text-sm text-slate-100 group-hover:text-rose-300 transition line-clamp-1">
                        {item.titulo}
                      </h3>
                      <p className="text-[11px] text-slate-400 line-clamp-1">
                        {esOtro
                          ? item.sinopsis || item.genero || 'Abrir chat del plan'
                          : esLibro
                          ? item.director
                          : item.genero}
                      </p>
                    </div>

                    {esOtro ? (
                      <div className="pt-2 border-t border-slate-800/70 space-y-1.5">
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="text-slate-400">
                            Propuesto por <strong className="text-rose-300">{item.recomendadoPor}</strong>
                          </span>
                          {esRosa && (
                            <button
                              onClick={(e) => eliminarItem(item.id, e)}
                              title="Eliminar plan (Solo Rosa)"
                              className="text-slate-500 hover:text-red-400 p-0.5"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                        <div className="w-full flex items-center justify-center space-x-1.5 py-1.5 rounded-xl text-xs font-bold bg-fuchsia-950/70 border border-fuchsia-500/40 text-fuchsia-200 group-hover:bg-fuchsia-900/70 transition">
                          <span>💬 Entrar al chat ({totalMensajes})</span>
                        </div>
                        <button
                          onClick={(e) => toggleNoMeInteresa(item, e)}
                          className="w-full py-1 rounded-lg text-[10px] font-semibold text-slate-400 hover:text-rose-300 hover:bg-slate-800/80 transition"
                        >
                          {ocultoParaMi ? '↩ Volver a mostrar en mi muro' : '✕ No me interesa'}
                        </button>
                      </div>
                    ) : (
                      <div className="pt-2 border-t border-slate-800/70 space-y-1.5">
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="text-slate-400 flex items-center gap-1">
                            <Users className="w-3 h-3 text-slate-500" />
                            {esLibro ? 'Leído:' : 'Vistas:'}{' '}
                            <strong className="text-white">
                              {cuantasLaVieron}/{amigas.length}
                            </strong>
                          </span>

                          {esRosa && (
                            <button
                              onClick={(e) => eliminarItem(item.id, e)}
                              title="Eliminar título (Solo Rosa)"
                              className="text-slate-500 hover:text-red-400 p-0.5"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        <button
                          onClick={(e) => toggleMiEstadoVista(item, e)}
                          className={`w-full flex items-center justify-center space-x-1 py-1.5 rounded-xl text-xs font-bold transition border ${
                            yoLaVi
                              ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-300 hover:bg-emerald-900'
                              : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white'
                          }`}
                        >
                          {yoLaVi ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              <span>
                                {esLibro ? '¡Ya lo leí!' : '¡Ya la vi!'} ({amigaActual?.nombre})
                              </span>
                            </>
                          ) : (
                            <>
                              <Clock className="w-3.5 h-3.5 text-slate-400" />
                              <span>{esLibro ? 'Marcar leído' : 'Marcar vista'}</span>
                            </>
                          )}
                        </button>

                        <button
                          onClick={(e) => toggleNoMeInteresa(item, e)}
                          className="w-full py-1 rounded-lg text-[10px] font-semibold text-slate-400 hover:text-rose-300 hover:bg-slate-800/80 transition"
                        >
                          {ocultoParaMi ? '↩ Volver a mostrar en mi muro' : '✕ No me interesa'}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* ==========================================
          MODAL: GESTIONAR AMIGAS / INTEGRANTES
         ========================================== */}
      {modalGestionAmigas && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl p-5 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2 text-rose-300">
                <Settings className="w-5 h-5" />
                <h3 className="text-base font-bold text-white">Gestionar Grupo de Amigas</h3>
              </div>
              <button onClick={() => setModalGestionAmigas(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={guardarAmiga}
              className="bg-slate-800/80 p-3.5 rounded-2xl border border-slate-700/80 space-y-3"
            >
              <h4 className="text-xs font-bold text-slate-300">
                {editandoAmigaId ? 'Editar perfil de amiga' : 'Añadir nueva amiga'}
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Nombre *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. María"
                    value={formAmiga.nombre}
                    onChange={(e) => setFormAmiga({ ...formAmiga, nombre: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Color de perfil</label>
                  <select
                    value={formAmiga.color}
                    onChange={(e) => setFormAmiga({ ...formAmiga, color: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl px-2 py-1.5 text-xs focus:outline-none"
                  >
                    {COLORES_AMIGA.map((c) => (
                      <option key={c.class} value={c.class}>
                        {c.nombre}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Elige un Avatar / Icono</label>
                <div className="flex flex-wrap gap-1.5">
                  {AVATARES_DISPONIBLES.map((av) => (
                    <button
                      key={av}
                      type="button"
                      onClick={() => setFormAmiga({ ...formAmiga, avatar: av })}
                      className={`p-1.5 rounded-xl text-sm transition ${
                        formAmiga.avatar === av
                          ? 'bg-rose-600 text-white ring-2 ring-white scale-110'
                          : 'bg-slate-900 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {av}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-1">
                {editandoAmigaId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditandoAmigaId(null);
                      setFormAmiga({ id: '', nombre: '', avatar: '🌸', color: 'bg-pink-500' });
                    }}
                    className="px-3 py-1.5 bg-slate-700 text-slate-300 text-xs rounded-xl"
                  >
                    Cancelar
                  </button>
                )}
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-md"
                >
                  {editandoAmigaId ? 'Guardar Cambios' : 'Añadir Amiga'}
                </button>
              </div>
            </form>

            <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
              <h4 className="text-xs font-bold text-slate-400">Integrantes del grupo ({amigas.length}):</h4>

              {amigas.map((amiga) => (
                <div
                  key={amiga.id}
                  className="flex items-center justify-between bg-slate-800/50 p-2.5 rounded-xl border border-slate-700/50"
                >
                  <div className="flex items-center space-x-2">
                    <span
                      className={`w-7 h-7 rounded-lg ${
                        amiga.color || 'bg-rose-500'
                      } flex items-center justify-center text-sm`}
                    >
                      {amiga.avatar || '🌸'}
                    </span>
                    <span className="text-xs font-bold text-white">{amiga.nombre}</span>
                  </div>

                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => prepararEdicionAmiga(amiga)}
                      className="p-1.5 text-slate-400 hover:text-white bg-slate-700/50 rounded-lg text-xs"
                      title="Editar"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => eliminarAmiga(amiga.id)}
                      className="p-1.5 text-slate-400 hover:text-red-400 bg-slate-700/50 rounded-lg text-xs"
                      title="Eliminar perfil"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setModalGestionAmigas(false)}
                className="px-5 py-2 bg-slate-800 text-slate-200 font-bold text-xs rounded-xl"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL BÚSQUEDA / NUEVA SUGERENCIA */}
      {modalBusquedaOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Plus className="w-5 h-5 text-rose-400" />
                <h3 className="text-base font-bold text-white">Nueva sugerencia para el grupo</h3>
              </div>
              <button
                onClick={() => setModalBusquedaOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-6 space-y-4 overflow-y-auto">
              {/* Selector Pelis/Series vs Libros */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setTipoBusquedaAPI('audiovisual');
                    setResultadosAPI([]);
                  }}
                  className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center space-x-2 border transition ${
                    tipoBusquedaAPI === 'audiovisual'
                      ? 'bg-rose-600 border-rose-500 text-white shadow'
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                  }`}
                >
                  <Film className="w-4 h-4" />
                  <span>🎬 Películas y Series</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setTipoBusquedaAPI('libro');
                    setResultadosAPI([]);
                  }}
                  className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center space-x-2 border transition ${
                    tipoBusquedaAPI === 'libro'
                      ? 'bg-emerald-600 border-emerald-500 text-white shadow'
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                  }`}
                >
                  <BookOpen className="w-4 h-4" />
                  <span>📚 Libros</span>
                </button>
              </div>

              <form onSubmit={buscarContenidoAPI} className="flex gap-2">
                <input
                  type="text"
                  placeholder={
                    escuchandoVoz === 'busqueda'
                      ? '🎙️ Escuchando... di el título en voz alta'
                      : tipoBusquedaAPI === 'libro'
                      ? 'Escribe o dicta el libro...'
                      : 'Escribe o dicta la peli o serie...'
                  }
                  value={queryAPI}
                  onChange={(e) => setQueryAPI(e.target.value)}
                  className={`flex-1 bg-slate-800 border text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none ${
                    escuchandoVoz === 'busqueda'
                      ? 'border-rose-500 ring-2 ring-rose-500/40'
                      : 'border-slate-700 focus:border-rose-500'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => iniciarDictadoVoz('busqueda')}
                  title="Dictar título por voz"
                  className={`px-3.5 py-2.5 rounded-xl font-bold text-sm flex items-center justify-center border transition shrink-0 ${
                    escuchandoVoz === 'busqueda'
                      ? 'bg-red-600 border-red-400 text-white animate-pulse shadow-lg shadow-red-500/40'
                      : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-rose-300'
                  }`}
                >
                  <Mic className="w-4 h-4" />
                </button>
                <button
                  type="submit"
                  disabled={loadingAPI}
                  className="bg-rose-600 hover:bg-rose-500 text-white px-5 py-2.5 rounded-xl font-medium text-sm flex items-center space-x-2 transition disabled:opacity-50"
                >
                  {loadingAPI ? <span>Buscando...</span> : <span>Buscar</span>}
                </button>
              </form>

              {avisoVoz && (
                <div className="bg-amber-950/70 border border-amber-500/40 text-amber-200 text-xs rounded-xl p-2.5">
                  🎙️ {avisoVoz}
                </div>
              )}

              <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                <span>¿Quieres proponer una exposición, concierto o plan?</span>
                <button
                  type="button"
                  onClick={() => {
                    setModalBusquedaOpen(false);
                    setFormManual((prev) => ({
                      ...prev,
                      tipo: tipoBusquedaAPI === 'libro' ? 'libro' : 'pelicula',
                      plataforma: tipoBusquedaAPI === 'libro' ? 'lo_tengo' : 'netflix'
                    }));
                    setModalNuevaManual(true);
                  }}
                  className="text-rose-400 hover:underline font-semibold flex items-center space-x-1"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Añadir manual / Otros</span>
                </button>
              </div>

              <div className="space-y-3 pt-2">
                {resultadosAPI.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-slate-800/60 p-3 rounded-2xl border border-slate-700/60 gap-3"
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <img
                        src={item.poster}
                        alt={item.titulo}
                        className="w-12 h-16 object-cover rounded-lg shrink-0 bg-slate-700"
                        onError={(e) => {
                          e.target.src =
                            'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=500&q=80';
                        }}
                      />
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center space-x-2">
                          <span
                            className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase ${
                              item.tipo === 'libro'
                                ? 'bg-emerald-900/80 text-emerald-200'
                                : item.tipo === 'serie'
                                ? 'bg-purple-900/80 text-purple-200'
                                : 'bg-rose-900/80 text-rose-200'
                            }`}
                          >
                            {item.tipo === 'libro'
                              ? '📚 Libro'
                              : item.tipo === 'serie'
                              ? `Serie (${item.temporadas} Temp)`
                              : 'Película'}
                          </span>
                          <span className="text-xs text-slate-400">{item.year}</span>
                        </div>
                        <h4 className="font-bold text-sm text-white truncate">{item.titulo}</h4>
                        <p className="text-[11px] text-slate-400 truncate">
                          {item.tipo === 'libro' ? item.director : item.genero}
                        </p>
                        {item.sinopsis &&
                          item.sinopsis !== 'Sin argumento disponible.' &&
                          item.sinopsis !== 'Sin sinopsis disponible.' && (
                            <p className="text-[10px] text-slate-300/80 line-clamp-2 mt-0.5 leading-snug">
                              {item.sinopsis}
                            </p>
                          )}
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 w-full sm:w-auto justify-end shrink-0">
                      <select
                        aria-label="¿Dónde ver?"
                        value={item.plataforma}
                        onChange={(e) => {
                          const nuevaPlat = e.target.value;
                          setResultadosAPI((prev) =>
                            prev.map((it, i) => (i === idx ? { ...it, plataforma: nuevaPlat } : it))
                          );
                        }}
                        className="bg-slate-900 text-slate-200 text-xs font-semibold rounded-xl px-2.5 py-1.5 border border-slate-700 focus:outline-none focus:border-purple-500"
                      >
                        {(item.tipo === 'libro' ? PLATAFORMAS_LIBROS : PLATAFORMAS).map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.nombre}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => agregarItemDB(item)}
                        className="bg-purple-600 hover:bg-purple-500 text-white text-xs px-3.5 py-1.5 rounded-xl font-medium transition shrink-0 flex items-center space-x-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Añadir</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FORMULARIO MANUAL / OTROS PLANES */}
      {modalNuevaManual && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Añadir Sugerencia Manualmente</h3>
              <button onClick={() => setModalNuevaManual(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                agregarItemDB({
                  ...formManual,
                  temporadas: formManual.tipo === 'serie' ? Number(formManual.temporadas) : 0,
                  capitulosTotales: formManual.tipo === 'serie' ? Number(formManual.capitulosTotales) : 0,
                  poster:
                    formManual.poster ||
                    (formManual.tipo === 'otro'
                      ? 'https://images.unsplash.com/photo-1518998053901-5348d3961a04?w=500&q=80'
                      : formManual.tipo === 'libro'
                      ? 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=500&q=80'
                      : 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=500&q=80')
                });
              }}
              className="p-5 space-y-4"
            >
              <div>
                <label className="text-xs text-slate-400 block mb-1">Apartado *</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'pelicula', label: '🎬 Peli' },
                    { id: 'serie', label: '📺 Serie' },
                    { id: 'libro', label: '📚 Libro' },
                    { id: 'otro', label: '✨ Otros' }
                  ].map((op) => (
                    <button
                      key={op.id}
                      type="button"
                      onClick={() =>
                        setFormManual({
                          ...formManual,
                          tipo: op.id,
                          plataforma: op.id === 'libro' ? 'lo_tengo' : 'sin_especificar'
                        })
                      }
                      className={`py-2 px-2 rounded-xl text-xs font-bold border ${
                        formManual.tipo === op.id
                          ? 'bg-rose-600 border-rose-500 text-white'
                          : 'bg-slate-800 border-slate-700 text-slate-400'
                      }`}
                    >
                      {op.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Título *</label>
                <input
                  type="text"
                  required
                  value={formManual.titulo}
                  onChange={(e) => setFormManual({ ...formManual, titulo: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-rose-500"
                />
              </div>

              {formManual.tipo !== 'otro' && (
                <div>
                  <label className="text-xs text-slate-400 block mb-1">
                    {formManual.tipo === 'libro' ? 'Disponibilidad *' : 'Plataforma *'}
                  </label>
                  <select
                    value={formManual.plataforma}
                    onChange={(e) => setFormManual({ ...formManual, plataforma: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 text-white text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-purple-500"
                  >
                    {(formManual.tipo === 'libro' ? PLATAFORMAS_LIBROS : PLATAFORMAS).map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nombre}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">
                    {formManual.tipo === 'otro' ? 'Fecha / Cuándo' : 'Año'}
                  </label>
                  <input
                    type="text"
                    placeholder={formManual.tipo === 'otro' ? 'Ej. Este viernes' : '2024'}
                    value={formManual.year}
                    onChange={(e) => setFormManual({ ...formManual, year: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">
                    {formManual.tipo === 'libro'
                      ? 'Autor/a'
                      : formManual.tipo === 'otro'
                      ? 'Lugar / Tipo'
                      : 'Género'}
                  </label>
                  <input
                    type="text"
                    value={formManual.tipo === 'libro' ? formManual.director : formManual.genero}
                    onChange={(e) =>
                      formManual.tipo === 'libro'
                        ? setFormManual({ ...formManual, director: e.target.value })
                        : setFormManual({ ...formManual, genero: e.target.value })
                    }
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">
                  {formManual.tipo === 'libro'
                    ? 'Argumento / Sinopsis'
                    : formManual.tipo === 'otro'
                    ? 'Detalles del plan'
                    : 'Sinopsis'}
                </label>
                <textarea
                  rows="3"
                  value={formManual.sinopsis}
                  onChange={(e) => setFormManual({ ...formManual, sinopsis: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl p-2.5 text-xs"
                ></textarea>
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setModalNuevaManual(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 text-xs rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white font-medium text-xs rounded-xl"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL FICHA COMPLETA Y CHAT */}
      {modalDetalle && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl relative my-4">
            {/* Barra superior fija con botón Volver */}
            <div className="sticky top-0 z-20 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 px-4 py-3 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setModalDetalle(null)}
                className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 bg-gradient-to-r from-rose-600 to-purple-600 hover:from-rose-500 hover:to-purple-500 text-white text-xs font-bold rounded-xl shadow transition"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Volver al menú principal</span>
              </button>

              <button
                type="button"
                onClick={() => setModalDetalle(null)}
                className="text-slate-400 hover:text-white p-1.5 rounded-full bg-slate-800/80"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col sm:flex-row">
              {/* Portada */}
              <div className="sm:w-2/5 relative bg-slate-800 shrink-0">
                <img
                  src={modalDetalle.poster}
                  alt={modalDetalle.titulo}
                  className="w-full h-56 sm:h-full object-cover"
                  onError={(e) => {
                    e.target.src =
                      modalDetalle.tipo === 'otro'
                        ? 'https://images.unsplash.com/photo-1518998053901-5348d3961a04?w=500&q=80'
                        : 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=500&q=80';
                  }}
                />
              </div>

              {/* Contenido, Argumento y Chat */}
              <div className="sm:w-3/5 p-5 space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${
                        modalDetalle.tipo === 'libro'
                          ? 'bg-emerald-900/60 text-emerald-300 border-emerald-700'
                          : modalDetalle.tipo === 'serie'
                          ? 'bg-purple-900/60 text-purple-300 border-purple-700'
                          : modalDetalle.tipo === 'otro'
                          ? 'bg-fuchsia-900/60 text-fuchsia-300 border-fuchsia-700'
                          : 'bg-rose-900/60 text-rose-300 border-rose-700'
                      }`}
                    >
                      {modalDetalle.tipo === 'libro'
                        ? '📚 Libro'
                        : modalDetalle.tipo === 'serie'
                        ? '📺 Serie'
                        : modalDetalle.tipo === 'otro'
                        ? '✨ Otros / Plan'
                        : '🎬 Película'}
                    </span>

                    {modalDetalle.tipo !== 'otro' && (
                      <div className="flex items-center space-x-1.5">
                        <span className="text-[11px] font-semibold text-purple-300">
                          {modalDetalle.tipo === 'libro' ? 'Estado:' : '¿Dónde ver?'}
                        </span>
                        <select
                          value={
                            modalDetalle.plataforma ||
                            (modalDetalle.tipo === 'libro' ? 'lo_tengo' : 'sin_especificar')
                          }
                          onChange={(e) => cambiarPlataformaDB(modalDetalle.id, e.target.value)}
                          className="bg-slate-800 text-white text-xs font-bold rounded-lg px-2.5 py-1 border border-purple-500/40 focus:outline-none"
                        >
                          {(modalDetalle.tipo === 'libro' ? PLATAFORMAS_LIBROS : PLATAFORMAS).map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.nombre}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  <h2 className="text-xl sm:text-2xl font-bold text-white leading-snug">
                    {modalDetalle.titulo}
                  </h2>

                  <p className="text-xs text-slate-400">
                    {modalDetalle.tipo === 'libro'
                      ? `✍️ ${modalDetalle.director || 'Autor/a'} ${
                          modalDetalle.year ? `• ${modalDetalle.year}` : ''
                        }`
                      : `${modalDetalle.year || ''} ${
                          modalDetalle.genero ? `• ${modalDetalle.genero}` : ''
                        }`}
                  </p>

                  {/* BLOQUE DESTACADO DE ARGUMENTO / SINOPSIS */}
                  <div className="bg-slate-800/70 border border-slate-700/80 rounded-2xl p-3 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-rose-300 block">
                        {modalDetalle.tipo === 'libro'
                          ? '📖 Argumento del libro'
                          : modalDetalle.tipo === 'otro'
                          ? '✨ Detalles del plan'
                          : '🎬 Sinopsis'}
                      </span>

                      <div className="flex items-center gap-1.5">
                        {modalDetalle.tipo === 'libro' && (
                          <button
                            type="button"
                            disabled={buscandoArgumentoDetalle}
                            onClick={() => completarArgumentoEnFicha(modalDetalle)}
                            className="text-[10px] font-bold bg-purple-700 hover:bg-purple-600 text-white px-2.5 py-1 rounded-lg transition disabled:opacity-50"
                          >
                            {buscandoArgumentoDetalle ? 'Buscando...' : '🔄 Reintentar búsqueda'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setTextoSinopsisEditada(modalDetalle.sinopsis || '');
                            setEditandoSinopsisDetalle((prev) => !prev);
                          }}
                          className="text-[10px] font-bold bg-slate-700 hover:bg-slate-600 text-slate-200 px-2.5 py-1 rounded-lg transition"
                        >
                          {editandoSinopsisDetalle ? 'Cancelar' : '✏️ Editar'}
                        </button>
                      </div>
                    </div>

                    {editandoSinopsisDetalle ? (
                      <div className="space-y-2 pt-1">
                        <textarea
                          rows="4"
                          value={textoSinopsisEditada}
                          onChange={(e) => setTextoSinopsisEditada(e.target.value)}
                          placeholder="Escribe o pega aquí el argumento..."
                          className="w-full bg-slate-900 border border-rose-500/60 text-white text-xs rounded-xl p-2.5 focus:outline-none leading-relaxed"
                        />
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => guardarSinopsisEditadaEnFicha(modalDetalle)}
                            className="bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold px-3.5 py-1.5 rounded-xl"
                          >
                            Guardar argumento
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-200 leading-relaxed whitespace-pre-line max-h-40 overflow-y-auto pr-1">
                        {modalDetalle.sinopsis || 'Sin argumento disponible.'}
                      </p>
                    )}
                  </div>

                  {/* SECCIÓN CHAT EN GRUPO */}
                  <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-3 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-purple-300">
                        💬 Chat del grupo ({(modalDetalle.chat?.length || 0) + (modalDetalle.reviews?.length || 0)})
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setChatExpandido((prev) => !prev)}
                          className="text-[11px] font-bold text-rose-300 hover:text-rose-200 bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-700"
                        >
                          {chatExpandido ? '⤡ Contraer chat' : '⤢ Ampliar chat'}
                        </button>
                        {esRosa && (modalDetalle.chat?.length || 0) > 0 && (
                          <button
                            type="button"
                            onClick={vaciarTodoElChat}
                            className="text-[10px] text-red-400 hover:text-red-300"
                          >
                            Vaciar
                          </button>
                        )}
                      </div>
                    </div>

                    <div
                      className={`space-y-2.5 overflow-y-auto pr-1 flex flex-col transition-all duration-200 ${
                        chatExpandido ? 'min-h-[300px] max-h-[55vh]' : 'min-h-[130px] max-h-60'
                      }`}
                    >
                      {modalDetalle.reviews?.map((rev) => (
                        <div
                          key={rev.id}
                          className="bg-slate-800/70 p-2 rounded-xl border border-amber-500/20 space-y-0.5 self-start max-w-[90%]"
                        >
                          <div className="flex items-center justify-between gap-2 text-[10px]">
                            <span className="font-bold text-amber-300">
                              ⭐ {rev.usuario} ({rev.nota}/5)
                            </span>
                            {esRosa && (
                              <button
                                type="button"
                                onClick={() => eliminarMensajeChat(rev.id, true)}
                                title="Borrar valoración (Solo Rosa)"
                                className="text-slate-500 hover:text-red-400 transition"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                          {rev.comentario && (
                            <p className="text-[11px] text-slate-200">{rev.comentario}</p>
                          )}
                        </div>
                      ))}

                      {modalDetalle.chat?.map((msg) => {
                        const esMio = msg.usuario === amigaActual?.nombre;
                        return (
                          <div
                            key={msg.id}
                            className={`flex flex-col max-w-[85%] rounded-2xl px-3 py-2 text-xs ${
                              esMio
                                ? 'bg-gradient-to-r from-rose-600/80 to-purple-600/80 text-white self-end rounded-br-sm'
                                : 'bg-slate-800 text-slate-200 self-start rounded-bl-sm border border-slate-700/60'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 mb-0.5">
                              <span className="text-[10px] font-bold opacity-90">
                                {msg.avatar || '🌸'} {msg.usuario}
                              </span>
                              <div className="flex items-center gap-1.5">
                                {msg.hora && <span className="text-[9px] opacity-70">{msg.hora}</span>}
                                {esRosa && (
                                  <button
                                    type="button"
                                    onClick={() => eliminarMensajeChat(msg.id, false)}
                                    title="Borrar mensaje (Solo Rosa)"
                                    className="opacity-70 hover:opacity-100 text-red-200"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                            </div>
                            <p className="text-xs leading-relaxed whitespace-pre-line">{msg.comentario}</p>
                          </div>
                        );
                      })}
                    </div>

                    {/* CAJA DE TEXTO AMPLIA PARA ESCRIBIR O DICTAR COMENTARIOS */}
                    <form onSubmit={enviarMensajeChat} className="space-y-2 pt-1">
                      <textarea
                        rows="4"
                        placeholder={
                          escuchandoVoz === 'chat'
                            ? '🎙️ Escuchando tu comentario... habla ahora'
                            : `Escribe o dicta aquí tu comentario como ${amigaActual?.nombre}...`
                        }
                        value={mensajeChat}
                        onChange={(e) => setMensajeChat(e.target.value)}
                        className={`w-full bg-slate-900 border text-white text-sm rounded-2xl p-3.5 focus:outline-none resize-y leading-relaxed ${
                          escuchandoVoz === 'chat'
                            ? 'border-rose-500 ring-2 ring-rose-500/40'
                            : 'border-slate-700 focus:border-rose-500'
                        }`}
                      />
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => iniciarDictadoVoz('chat')}
                          className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 border transition ${
                            escuchandoVoz === 'chat'
                              ? 'bg-red-600 border-red-400 text-white animate-pulse shadow-md'
                              : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-rose-300'
                          }`}
                        >
                          <Mic className="w-3.5 h-3.5" />
                          <span>{escuchandoVoz === 'chat' ? 'Escuchando...' : 'Dictar por voz'}</span>
                        </button>

                        <button
                          type="submit"
                          disabled={!mensajeChat.trim()}
                          className="bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-white px-5 py-2.5 rounded-xl text-xs font-bold flex items-center space-x-2 transition shadow-md"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Enviar comentario</span>
                        </button>
                      </div>
                      {avisoVoz && (
                        <p className="text-[11px] text-amber-300 bg-amber-950/60 border border-amber-500/30 rounded-xl px-3 py-1.5">
                          🎙️ {avisoVoz}
                        </p>
                      )}
                    </form>
                  </div>
                </div>

                {/* PIE DE FICHA */}
                <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {modalDetalle.tipo !== 'otro' && (
                      <button
                        type="button"
                        onClick={() => {
                          const item = modalDetalle;
                          setModalDetalle(null);
                          setModalReview(item);
                        }}
                        className="bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs px-3.5 py-2 rounded-xl font-semibold flex items-center space-x-1.5 transition"
                      >
                        <Star className="w-3.5 h-3.5 fill-amber-400" />
                        <span>Puntuar ({calcularPromedio(modalDetalle.reviews)}/5)</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setModalDetalle(null)}
                      className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs px-3.5 py-2 rounded-xl font-bold flex items-center space-x-1.5 transition"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Volver al menú</span>
                    </button>
                  </div>

                  {esRosa && (
                    <button
                      type="button"
                      onClick={(e) => eliminarItem(modalDetalle.id, e)}
                      className="text-slate-500 hover:text-red-400 p-2 flex items-center space-x-1 text-xs"
                      title="Eliminar de la biblioteca (Solo Rosa)"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Eliminar</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL RESEÑA / PUNTUACIÓN */}
      {modalReview && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white">Puntuar y Opinar</h3>
                <p className="text-xs text-rose-300">{modalReview.titulo}</p>
              </div>
              <button onClick={() => setModalReview(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={guardarResena} className="space-y-4">
              <div className="flex flex-col items-center space-y-2 py-2">
                <span className="text-xs text-slate-400">
                  Puntuación de <strong className="text-rose-300">{amigaActual?.nombre}</strong>:
                </span>
                <div className="flex items-center space-x-2">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setNuevaNota(num)}
                      className="p-1 focus:outline-none transition transform hover:scale-110"
                    >
                      <Star
                        className={`w-8 h-8 ${
                          num <= nuevaNota ? 'fill-amber-400 text-amber-400' : 'text-slate-700'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <span className="text-xs font-bold text-amber-400">{nuevaNota} de 5 Estrellas</span>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Comentario opcional:</label>
                <textarea
                  rows="3"
                  placeholder="¿Qué te ha parecido?"
                  value={nuevoComentario}
                  onChange={(e) => setNuevoComentario(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl p-3 text-xs focus:outline-none focus:border-rose-500"
                ></textarea>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalReview(null)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 text-xs rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-rose-500 to-purple-600 text-white font-semibold text-xs rounded-xl shadow-lg shadow-rose-500/25"
                >
                  Guardar Puntuación
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL AYUDA */}
      {modalAyuda && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2 text-rose-300">
                <Share2 className="w-5 h-5" />
                <h3 className="text-base font-bold text-white">¿Cómo funciona Cultura compartida?</h3>
              </div>
              <button onClick={() => setModalAyuda(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
              <div className="p-3 bg-purple-950/40 rounded-2xl border border-purple-800/40 space-y-1">
                <h4 className="font-bold text-purple-300 text-sm">1. Películas, Series, Libros y Otros</h4>
                <p>
                  Pulsa <strong>Nueva sugerencia</strong> para recomendar películas, series, libros (con
                  portada y argumento en español) o planes culturales como exposiciones y conciertos.
                </p>
              </div>

              <div className="p-3 bg-slate-800/80 rounded-2xl border border-slate-700 space-y-1">
                <h4 className="font-bold text-rose-300 text-sm">2. Tu muro a tu medida</h4>
                <p>
                  Si una sugerencia no te llama la atención, toca <strong>✕ No me interesa</strong> para
                  ocultarla solo de tu muro (sin borrársela a tus amigas).
                </p>
              </div>

              <div className="p-3 bg-slate-800/80 rounded-2xl border border-slate-700 space-y-1">
                <h4 className="font-bold text-amber-300 text-sm">3. Chat en tiempo real</h4>
                <p>
                  Entra en cualquier tarjeta para leer el argumento completo y comentar en el chat del
                  grupo.
                </p>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setModalAyuda(false)}
                className="px-5 py-2 bg-rose-600 text-white font-bold text-xs rounded-xl"
              >
                ¡Entendido!
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="max-w-7xl mx-auto px-4 text-center py-8 text-slate-600 text-xs border-t border-slate-900 mt-12">
        <p>Cultura compartida • Cine, series, libros y planes sincronizados en tiempo real ✨</p>
      </footer>
    </div>
  );
}
