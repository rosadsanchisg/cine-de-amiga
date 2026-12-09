import React, { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot
} from 'firebase/firestore';
import {
  Film,
  Tv,
  BookOpen,
  Star,
  Plus,
  Search,
  CheckCircle,
  Clock,
  Trash2,
  Edit3,
  X,
  Smile,
  Layers,
  PlayCircle,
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
  Calendar
} from 'lucide-react';

// ==========================================
// CONFIGURACIÓN DE FIREBASE Y GLOBALES
// ==========================================
// Si subes a GitHub / Vercel, rellena aquí tus datos de Firebase si no usas variables de entorno:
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

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'cine-de-amigas-app';
const esModoDemoLocal = firebaseConfig.apiKey === 'demo-key';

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
    sinopsis: 'En 1972, un vuelo procedente de Uruguay se estrella en un glaciar en los Andes. Solo 29 de sus 45 pasajeros sobreviven al accidente y deberán recurrir a medidas extremas para mantenerse con vida.',
    poster: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=500&q=80',
    vistasPorUsuario: { Rosa: true, Ester: true },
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
    sinopsis: 'Un amanecer de 1945, un muchacho es conducido por su padre a un misterioso lugar oculto en el corazón de la ciudad vieja: El Cementerio de los Libros Olvidados.',
    poster: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=500&q=80',
    vistasPorUsuario: { Ester: true },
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
    reviews: [],
    chat: [{ id: 'c2', usuario: 'Susi', avatar: '🦋', comentario: '¡Yo me apunto seguro!', hora: '18:30' }],
    creadoEn: new Date().toISOString()
  }
];

// PLATAFORMAS DE STREAMING (PELÍCULAS Y SERIES)
const PLATAFORMAS = [
  { id: 'netflix', nombre: 'Netflix', color: 'bg-red-600 text-white border-red-500' },
  { id: 'prime', nombre: 'Prime Video', color: 'bg-sky-600 text-white border-sky-400' },
  { id: 'disney', nombre: 'Disney+', color: 'bg-blue-700 text-white border-blue-400' },
  { id: 'hbomax', nombre: 'Max (HBO)', color: 'bg-purple-700 text-white border-purple-400' },
  { id: 'movistar', nombre: 'Movistar+', color: 'bg-cyan-600 text-white border-cyan-400' },
  { id: 'appletv', nombre: 'Apple TV+', color: 'bg-slate-700 text-slate-100 border-slate-500' },
  { id: 'filmin', nombre: 'Filmin', color: 'bg-emerald-600 text-white border-emerald-400' },
  { id: 'skyshowtime', nombre: 'SkyShowtime', color: 'bg-indigo-600 text-white border-indigo-400' },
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
    const res = await fetch(
      `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=es&dt=t&q=${encodeURIComponent(texto)}`
    );
    const data = await res.json();
    if (Array.isArray(data) && Array.isArray(data[0])) {
      return data[0].map((part) => part[0]).join('');
    }
    return texto;
  } catch (e) {
    return texto;
  }
};

export default function App() {
  // Autenticación & Perfil activo (empieza en null para detenerse en la portada)
  const [user, setUser] = useState(null);
  const [amigaActual, setAmigaActual] = useState(null);

  // Estados Base de Datos (Sincronizados)
  const [amigas, setAmigas] = useState([]);
  const [catalogo, setCatalogo] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filtros
  const [filtroTipo, setFiltroTipo] = useState('todos'); // todos | pelicula | serie | libro | otro
  const [filtroEstado, setFiltroEstado] = useState('mis_pendientes');
  const [filtroPlataforma, setFiltroPlataforma] = useState('todas');
  const [filtroGenero, setFiltroGenero] = useState('todos');
  const [busquedaLocal, setBusquedaLocal] = useState('');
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
  const [tipoBusquedaAPI, setTipoBusquedaAPI] = useState('audiovisual'); // audiovisual | libro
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
    plataforma: 'netflix',
    sinopsis: '',
    poster: ''
  });

  // Control de novedades vistas por pestaña
  const [ultimaVisitaTipo, setUltimaVisitaTipo] = useState({
    pelicula: 0,
    serie: 0,
    libro: 0,
    otro: 0
  });

  // Reseña
  const [nuevaNota, setNuevaNota] = useState(5);
  const [nuevoComentario, setNuevoComentario] = useState('');

  // Chat en Ficha
  const [mensajeChat, setMensajeChat] = useState('');
  const [chatExpandido, setChatExpandido] = useState(false);

  const esRosa = amigaActual?.nombre?.trim().toLowerCase() === 'rosa';

  // 1. INICIALIZACIÓN AUTH
  useEffect(() => {
    if (esModoDemoLocal) {
      setAmigas(AMIGAS_DEFAULT.map((a, idx) => ({ id: `demo-amiga-${idx}`, ...a })));
      setCatalogo(CATALOGO_DEMO_INICIAL);
      setLoading(false);
      return;
    }

    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Error autenticando:', err);
      }
    };

    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (usr) => setUser(usr));
    return () => unsubscribe();
  }, []);

  // 2. SINCRONIZACIÓN DE AMIGAS (FIRESTORE CON PROTECCIÓN ANTI-DUPLICADOS)
  useEffect(() => {
    if (esModoDemoLocal || !user) return;

    const amigasRef = collection(db, 'artifacts', appId, 'public', 'data', 'amigas');

    const unsubscribe = onSnapshot(
      amigasRef,
      async (snapshot) => {
        if (snapshot.empty) {
          // Creamos cada amiga con ID fijo (su nombre en minúsculas) para evitar duplicados aunque entren varios móviles a la vez
          for (const amiga of AMIGAS_DEFAULT) {
            const idFijo = amiga.nombre.trim().toLowerCase();
            const docFijoRef = doc(db, 'artifacts', appId, 'public', 'data', 'amigas', idFijo);
            await setDoc(docFijoRef, amiga);
          }
          return;
        }

        const listaUnica = [];
        const nombresVistos = new Set();

        for (const docSnap of snapshot.docs) {
          const data = docSnap.data();
          const claveNombre = (data.nombre || '').trim().toLowerCase();

          if (claveNombre && nombresVistos.has(claveNombre)) {
            // Si hay un duplicado en Firebase, lo eliminamos automáticamente
            deleteDoc(docSnap.ref).catch(() => {});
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
    if (esModoDemoLocal || !user) return;

    const itemsRef = collection(db, 'artifacts', appId, 'public', 'data', 'peliculas');

    const unsubscribe = onSnapshot(
      itemsRef,
      (snapshot) => {
        const docsData = [];
        snapshot.forEach((docSnap) => {
          docsData.push({ id: docSnap.id, ...docSnap.data() });
        });

        setCatalogo(docsData);
        setLoading(false);

        // Actualizar modalDetalle en tiempo real si está abierto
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

  // GESTIÓN DE INTEGRANTES (AÑADIR / EDITAR / ELIMINAR AMIGA)
  const guardarAmiga = async (e) => {
    e.preventDefault();
    if (!formAmiga.nombre.trim()) return;

    if (esModoDemoLocal) {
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
    try {
      const amigasRef = collection(db, 'artifacts', appId, 'public', 'data', 'amigas');

      if (editandoAmigaId) {
        const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'amigas', editandoAmigaId);
        await updateDoc(docRef, {
          nombre: formAmiga.nombre.trim(),
          avatar: formAmiga.avatar,
          color: formAmiga.color
        });
      } else {
        await addDoc(amigasRef, {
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
    if (esModoDemoLocal) {
      setAmigas((prev) => prev.filter((a) => a.id !== amigaId));
      return;
    }
    if (!user) return;
    try {
      const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'amigas', amigaId);
      await deleteDoc(docRef);

      if (editandoAmigaId === amigaId) {
        setEditandoAmigaId(null);
        setFormAmiga({ id: '', nombre: '', avatar: '🌸', color: 'bg-pink-500' });
      }
    } catch (error) {
      console.error('Error eliminando amiga:', error);
    }
  };

  // BUSCADOR API EXTERNA (PELIS/SERIES O LIBROS EN ESPAÑOL)
  const buscarContenidoAPI = async (e) => {
    e.preventDefault();
    if (!queryAPI.trim()) return;

    setLoadingAPI(true);
    try {
      if (tipoBusquedaAPI === 'libro') {
        // Búsqueda de Libros en Google Books API en español + Open Library como respaldo
        const resLibros = await fetch(
          `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(queryAPI)}&langRestrict=es&maxResults=8`
        );
        const dataLibros = await resLibros.json();

        if (dataLibros.items && dataLibros.items.length > 0) {
          const librosFormateados = await Promise.all(
            dataLibros.items.map(async (vol) => {
              const info = vol.volumeInfo || {};
              const imagen =
                info.imageLinks?.thumbnail?.replace('http://', 'https://') ||
                'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=500&q=80';
              const descripcionLimpia = info.description
                ? info.description.replace(/<[^>]+>/g, '')
                : 'Sin argumento disponible.';

              return {
                titulo: info.title || queryAPI,
                tipo: 'libro',
                year: info.publishedDate ? info.publishedDate.slice(0, 4) : '',
                genero: info.categories ? info.categories.join(' / ') : 'Novela / Lectura',
                director: info.authors ? info.authors.join(', ') : 'Autor/a desconocido',
                temporadas: 0,
                capitulosTotales: info.pageCount || 0,
                plataforma: 'lo_tengo',
                sinopsis: descripcionLimpia,
                poster: imagen
              };
            })
          );
          setResultadosAPI(librosFormateados);
        } else {
          // Respaldo con Open Library (catálogo abierto internacional y en español)
          const resOpenLib = await fetch(
            `https://openlibrary.org/search.json?q=${encodeURIComponent(queryAPI)}&limit=6`
          );
          const dataOpenLib = await resOpenLib.json();

          if (dataOpenLib.docs && dataOpenLib.docs.length > 0) {
            const librosOpen = dataOpenLib.docs.map((doc) => ({
              titulo: doc.title || queryAPI,
              tipo: 'libro',
              year: doc.first_publish_year ? doc.first_publish_year.toString() : '',
              genero: 'Lectura',
              director: doc.author_name ? doc.author_name.join(', ') : 'Autor/a desconocido',
              temporadas: 0,
              capitulosTotales: doc.number_of_pages_median || 0,
              plataforma: 'lo_tengo',
              sinopsis: `Libro encontrado en catálogo abierto (${doc.title}).`,
              poster: doc.cover_i
                ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`
                : 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=500&q=80'
            }));
            setResultadosAPI(librosOpen);
          } else {
            setResultadosAPI([
              {
                titulo: queryAPI,
                tipo: 'libro',
                year: new Date().getFullYear().toString(),
                genero: 'Lectura',
                director: 'Autor/a',
                temporadas: 0,
                capitulosTotales: 0,
                plataforma: 'lo_tengo',
                sinopsis: `Añadir el libro "${queryAPI}" a la biblioteca del grupo.`,
                poster: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=500&q=80'
              }
            ]);
          }
        }
      } else {
        // Búsqueda de Películas y Series en OMDb + traducción al español
        const response = await fetch(`https://www.omdbapi.com/?apikey=trilogy&s=${encodeURIComponent(queryAPI)}`);
        const data = await response.json();

        if (data.Response === 'True') {
          const formateados = await Promise.all(
            data.Search.slice(0, 6).map(async (item) => {
              try {
                const resDetalle = await fetch(`https://www.omdbapi.com/?apikey=trilogy&i=${item.imdbID}`);
                const detalle = await resDetalle.json();
                const esSerie = detalle.Type === 'series';

                const sinopsisOriginal = detalle.Plot !== 'N/A' ? detalle.Plot : 'Sin descripción disponible.';
                const generoOriginal = detalle.Genre !== 'N/A' ? detalle.Genre : 'Drama / Comedia';

                const [sinopsisEs, generoEs] = await Promise.all([
                  traducirAlEspanol(sinopsisOriginal),
                  traducirAlEspanol(generoOriginal)
                ]);

                return {
                  titulo: detalle.Title || item.Title,
                  tipo: esSerie ? 'serie' : 'pelicula',
                  year: detalle.Year || item.Year,
                  genero: generoEs || generoOriginal,
                  director: detalle.Director !== 'N/A' ? detalle.Director : 'Desconocido',
                  temporadas: esSerie ? parseInt(detalle.totalSeasons) || 1 : 0,
                  capitulosTotales: esSerie ? (parseInt(detalle.totalSeasons) || 1) * 10 : 0,
                  plataforma: 'netflix',
                  sinopsis: sinopsisEs || sinopsisOriginal,
                  poster:
                    detalle.Poster !== 'N/A' && detalle.Poster.startsWith('http')
                      ? detalle.Poster
                      : 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=500&q=80'
                };
              } catch (err) {
                return {
                  titulo: item.Title,
                  tipo: item.Type === 'series' ? 'serie' : 'pelicula',
                  year: item.Year,
                  genero: 'General',
                  director: 'Desconocido',
                  temporadas: item.Type === 'series' ? 1 : 0,
                  capitulosTotales: item.Type === 'series' ? 10 : 0,
                  plataforma: 'netflix',
                  sinopsis: 'Añadido desde la búsqueda.',
                  poster:
                    item.Poster !== 'N/A' && item.Poster.startsWith('http')
                      ? item.Poster
                      : 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=500&q=80'
                };
              }
            })
          );
          setResultadosAPI(formateados);
        } else {
          setResultadosAPI([
            {
              titulo: queryAPI,
              tipo: 'pelicula',
              year: new Date().getFullYear().toString(),
              genero: 'Cine / Serie',
              director: 'Creador',
              temporadas: 0,
              capitulosTotales: 0,
              plataforma: 'netflix',
              sinopsis: `Añadir "${queryAPI}" a la lista compartida.`,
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

  // GUARDAR EN FIRESTORE
  const agregarItemDB = async (nuevoItem) => {
    const itemCompleto = {
      ...nuevoItem,
      recomendadoPor: amigaActual ? amigaActual.nombre : 'Amiga',
      vistasPorUsuario: {},
      progresos: {},
      reviews: [],
      chat: [],
      creadoEn: new Date().toISOString()
    };

    if (esModoDemoLocal) {
      setCatalogo((prev) => [{ id: Date.now().toString(), ...itemCompleto }, ...prev]);
      setModalBusquedaOpen(false);
      setModalNuevaManual(false);
      setResultadosAPI([]);
      setQueryAPI('');
      if (nuevoItem.tipo) {
        setUltimaVisitaTipo((prev) => ({ ...prev, [nuevoItem.tipo]: 0 }));
      }
      return;
    }

    if (!user) return;
    try {
      const itemsRef = collection(db, 'artifacts', appId, 'public', 'data', 'peliculas');
      await addDoc(itemsRef, itemCompleto);
      setModalBusquedaOpen(false);
      setModalNuevaManual(false);
      setResultadosAPI([]);
      setQueryAPI('');
      // Destacar la pestaña correspondiente al nuevo elemento añadido
      if (nuevoItem.tipo) {
        setUltimaVisitaTipo((prev) => ({
          ...prev,
          [nuevoItem.tipo]: 0
        }));
      }
    } catch (error) {
      console.error('Error guardando elemento:', error);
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

    if (esModoDemoLocal) {
      setCatalogo((prev) => prev.map((it) => (it.id === item.id ? { ...it, vistasPorUsuario: nuevasVistas } : it)));
      if (modalDetalle?.id === item.id) {
        setModalDetalle((prev) => (prev ? { ...prev, vistasPorUsuario: nuevasVistas } : null));
      }
      return;
    }

    if (!user) return;
    try {
      const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'peliculas', item.id);
      await updateDoc(docRef, { vistasPorUsuario: nuevasVistas });

      if (modalDetalle?.id === item.id) {
        setModalDetalle((prev) => (prev ? { ...prev, vistasPorUsuario: nuevasVistas } : null));
      }
    } catch (error) {
      console.error('Error cambiando estado visto:', error);
    }
  };

  // ACTUALIZAR PLATAFORMA / DISPONIBILIDAD
  const cambiarPlataformaDB = async (itemId, nuevaPlataforma) => {
    if (!user) return;
    try {
      const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'peliculas', itemId);
      await updateDoc(docRef, { plataforma: nuevaPlataforma });
      if (modalDetalle?.id === itemId) {
        setModalDetalle((prev) => (prev ? { ...prev, plataforma: nuevaPlataforma } : null));
      }
    } catch (error) {
      console.error('Error cambiando plataforma:', error);
    }
  };

  // GUARDAR RESEÑA Y NOTA
  const guardarResena = async (e) => {
    e.preventDefault();
    if (!modalReview || !amigaActual || !user) return;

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

    try {
      const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'peliculas', modalReview.id);
      await updateDoc(docRef, { reviews: reviewsActualizadas });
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

    if (esModoDemoLocal) {
      setCatalogo((prev) => prev.map((it) => (it.id === modalDetalle.id ? { ...it, chat: chatActualizado } : it)));
      setModalDetalle((prev) => (prev ? { ...prev, chat: chatActualizado } : null));
      setMensajeChat('');
      return;
    }

    if (!user) return;
    try {
      const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'peliculas', modalDetalle.id);
      await updateDoc(docRef, { chat: chatActualizado });
      setMensajeChat('');
    } catch (error) {
      console.error('Error enviando mensaje al chat:', error);
    }
  };

  // BORRAR MENSAJE DEL CHAT (SOLO ROSA)
  const eliminarMensajeChat = async (msgId, esReview = false) => {
    if (!modalDetalle || !esRosa || !user) return;
    try {
      const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'peliculas', modalDetalle.id);
      if (esReview) {
        const filtradas = (modalDetalle.reviews || []).filter((r) => r.id !== msgId);
        await updateDoc(docRef, { reviews: filtradas });
      } else {
        const filtrados = (modalDetalle.chat || []).filter((m) => m.id !== msgId);
        await updateDoc(docRef, { chat: filtrados });
      }
    } catch (error) {
      console.error('Error eliminando mensaje:', error);
    }
  };

  // VACIAR TODO EL CHAT (SOLO ROSA)
  const vaciarTodoElChat = async () => {
    if (!modalDetalle || !esRosa || !user) return;
    try {
      const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'peliculas', modalDetalle.id);
      await updateDoc(docRef, { chat: [] });
    } catch (error) {
      console.error('Error vaciando chat:', error);
    }
  };

  // ELIMINAR TÍTULO INDIVIDUAL
  const eliminarItem = async (itemId, e) => {
    if (e) e.stopPropagation();
    if (!user) return;
    try {
      const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'peliculas', itemId);
      await deleteDoc(docRef);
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

  const totalVistasGrupo = (item) => {
    if (!item.vistasPorUsuario) return 0;
    return Object.values(item.vistasPorUsuario).filter(Boolean).length;
  };

  // Detectar si una pestaña tiene elementos recientes (últimas 48 horas y no revisados en esta sesión)
  const hayNovedadEnTipo = (tipo) => {
    const hace48h = Date.now() - 48 * 60 * 60 * 1000;
    const ultimoVisto = ultimaVisitaTipo[tipo] || 0;
    return catalogo.some((item) => {
      if (item.tipo !== tipo) return false;
      const fechaCreacion = item.creadoEn ? new Date(item.creadoEn).getTime() : 0;
      return fechaCreacion > hace48h && fechaCreacion > ultimoVisto;
    });
  };

  const seleccionarPestanaTipo = (nuevoTipo) => {
    setFiltroTipo(nuevoTipo);
    setFiltroPlataforma('todas');
    if (nuevoTipo !== 'todos') {
      setUltimaVisitaTipo((prev) => ({
        ...prev,
        [nuevoTipo]: Date.now()
      }));
    }
  };

  // ==========================================
  // PANTALLA DE PORTADA INICIAL (DETENIDA HASTA ELEGIR PERFIL)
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

          <div className="pt-2 border-t border-slate-800/80 flex justify-center">
            <button
              onClick={() => setModalGestionAmigas(true)}
              className="text-xs text-purple-300 hover:text-purple-200 flex items-center gap-1.5 font-semibold py-1.5 px-3 rounded-xl bg-purple-950/50 border border-purple-700/40"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Añadir o editar nombres</span>
            </button>
          </div>
        </div>

        {/* MODAL GESTIONAR AMIGAS DESDE PORTADA */}
        {modalGestionAmigas && (
          <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl p-5 space-y-5 text-left">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center space-x-2 text-rose-300">
                  <Settings className="w-5 h-5" />
                  <h3 className="text-base font-bold text-white">Gestionar Grupo de Amigas</h3>
                </div>
                <button onClick={() => setModalGestionAmigas(false)} className="text-slate-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={guardarAmiga} className="bg-slate-800/80 p-3.5 rounded-2xl border border-slate-700/80 space-y-3">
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
            </div>
          </div>
        )}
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
      if (filtroTipo === 'pelicula' && item.tipo !== 'pelicula') return false;
      if (filtroTipo === 'serie' && item.tipo !== 'serie') return false;
      if (filtroTipo === 'libro' && item.tipo !== 'libro') return false;
      if (filtroTipo === 'otro' && item.tipo !== 'otro') return false;

      if (filtroTipo !== 'otro' && filtroPlataforma !== 'todas' && item.plataforma !== filtroPlataforma)
        return false;

      const yoLaVi = miNombre ? contarVistasAmiga(item, miNombre) : false;
      const cuantasLaVieron = totalVistasGrupo(item);

      if (filtroTipo !== 'otro') {
        if (filtroEstado === 'mis_pendientes' && yoLaVi) return false;
        if (filtroEstado === 'mis_vistas' && !yoLaVi) return false;
        if (filtroEstado === 'nadie_ha_visto' && cuantasLaVieron > 0) return false;
        if (filtroEstado === 'todas_vistas' && cuantasLaVieron < amigas.length) return false;
      }

      if (filtroGenero !== 'todos' && (!item.genero || !item.genero.includes(filtroGenero))) return false;

      if (busquedaLocal.trim()) {
        const q = busquedaLocal.toLowerCase();
        const coincideTitulo = item.titulo?.toLowerCase().includes(q);
        const coincideDirector = item.director?.toLowerCase().includes(q);
        const coincideRecomendador = item.recomendadoPor?.toLowerCase().includes(q);
        return coincideTitulo || coincideDirector || coincideRecomendador;
      }

      return true;
    })
    .sort((a, b) => {
      if (ordenacion === 'nota') return calcularPromedio(b.reviews) - calcularPromedio(a.reviews);
      return new Date(b.creadoEn || 0) - new Date(a.creadoEn || 0);
    });

  const opcionesPlataformaFiltro = filtroTipo === 'libro' ? PLATAFORMAS_LIBROS : PLATAFORMAS;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-rose-500 selection:text-white pb-16">
      {/* HEADER LIMPIO SIN BARRA DE PERFILES */}
      <header className="relative bg-gradient-to-r from-rose-950 via-purple-950 to-slate-900 border-b border-rose-900/30 sticky top-0 z-30 backdrop-blur-md bg-opacity-95 shadow-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            {/* Logo */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 bg-gradient-to-tr from-rose-500 to-purple-600 rounded-2xl shadow-lg shadow-rose-500/20 text-white">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div>
                  <h1 className="text-xl sm:text-2xl font-black bg-gradient-to-r from-rose-300 via-pink-200 to-purple-300 bg-clip-text text-transparent tracking-tight">
                    Cultura compartida ✨
                  </h1>
                  <p className="text-[11px] text-rose-300/70 font-medium">
                    Cine, series, libros y planes culturales en grupo
                  </p>
                </div>
              </div>
            </div>

            {/* Acciones Header: Usuaria activa, Gestionar Amigas y Añadir */}
            <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2">
              <button
                onClick={() => setAmigaActual(null)}
                title="Cambiar de perfil"
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-rose-500/30 text-xs font-semibold text-slate-200 transition"
              >
                <span className="text-sm">{amigaActual?.avatar || '🌸'}</span>
                <span className="text-rose-200 font-bold">{amigaActual?.nombre}</span>
                <span className="text-[10px] text-slate-400 pl-1 border-l border-slate-700">Cambiar</span>
              </button>

              <button
                onClick={() => setModalGestionAmigas(true)}
                title="Añadir o editar amigas"
                className="p-2 bg-purple-900/50 hover:bg-purple-800 text-purple-300 rounded-xl border border-purple-500/30 text-xs flex items-center gap-1 transition"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span className="hidden md:inline font-bold">Amigas</span>
              </button>

              <button
                onClick={() => setModalAyuda(true)}
                title="¿Cómo funciona?"
                className="p-2 bg-slate-800 hover:bg-slate-700 text-purple-300 rounded-xl border border-purple-500/30 text-xs flex items-center gap-1.5 font-medium transition"
              >
                <HelpCircle className="w-4 h-4 text-purple-400" />
              </button>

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
                className="flex items-center justify-center space-x-1.5 px-4 py-2 bg-gradient-to-r from-rose-500 to-purple-600 hover:from-rose-600 hover:to-purple-700 text-white font-bold rounded-xl shadow-lg shadow-rose-500/25 transition transform hover:-translate-y-0.5 text-xs"
              >
                <Plus className="w-4 h-4" />
                <span>{filtroTipo === 'otro' ? 'Proponer Plan' : 'Añadir Título'}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* CONTENIDO PRINCIPAL */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* BARRA DE FILTROS */}
        <section className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 shadow-xl space-y-4">
          {/* Fila 1: Filtro por Plataformas / Disponibilidad (se oculta en Otros) */}
          {filtroTipo !== 'otro' && (
            <>
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Tv2 className="w-3.5 h-3.5 text-purple-400" />
                  {filtroTipo === 'libro'
                    ? 'Filtrar Libros por Disponibilidad:'
                    : 'Filtrar por Plataforma de Streaming:'}
                </label>

                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
                  <button
                    onClick={() => setFiltroPlataforma('todas')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition ${
                      filtroPlataforma === 'todas'
                        ? 'bg-rose-500 text-white shadow-md'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {filtroTipo === 'libro' ? 'Todos los Libros' : 'Todas las Plataformas'}
                  </button>
                  {opcionesPlataformaFiltro.map((plat) => (
                    <button
                      key={plat.id}
                      onClick={() => setFiltroPlataforma(plat.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 border transition ${
                        filtroPlataforma === plat.id
                          ? `${plat.color} ring-2 ring-white/50 scale-105 shadow-lg`
                          : 'bg-slate-800/80 text-slate-400 border-slate-700 hover:text-slate-200'
                      }`}
                    >
                      {plat.nombre}
                    </button>
                  ))}
                </div>
              </div>

              <div className="h-px bg-slate-800/80 w-full" />
            </>
          )}

          {/* Fila 2: Buscador, Pestañas Principales con aviso de novedad y Estado Personal */}
          <div className="flex flex-col lg:flex-row gap-3 items-center justify-between">
            <div className="relative w-full lg:w-56">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar título, autor o plan..."
                value={busquedaLocal}
                onChange={(e) => setBusquedaLocal(e.target.value)}
                className="w-full bg-slate-800 text-slate-100 text-xs rounded-xl pl-9 pr-3 py-2 border border-slate-700 focus:outline-none focus:border-rose-500 transition"
              />
            </div>

            {/* PESTAÑAS PRINCIPALES CON INDICADOR DESTACADO SI HAY ALGO NUEVO */}
            <div className="flex items-center bg-slate-800 p-1.5 rounded-2xl border border-slate-700 w-full lg:w-auto justify-start sm:justify-center overflow-x-auto gap-1">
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
                    className={`relative flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                      activa
                        ? 'bg-gradient-to-r from-rose-500 to-purple-600 text-white shadow-md'
                        : t.tieneNovedad
                        ? 'bg-amber-500/20 text-amber-200 border border-amber-400/60 shadow-sm shadow-amber-500/20 animate-pulse'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{t.label}</span>
                    {t.tieneNovedad && !activa && (
                      <span className="ml-1 inline-flex items-center px-1.5 py-0.2 rounded-full text-[9px] font-black bg-amber-400 text-slate-950">
                        ¡Nuevo!
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {filtroTipo !== 'otro' && (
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
                  }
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
              {filtroTipo === 'otro'
                ? 'Aún no hay exposiciones, conciertos ni otros planes propuestos'
                : 'No hay títulos en esta vista'}
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              {filtroTipo === 'otro'
                ? 'Pulsa "Proponer Plan" para compartir una exposición, concierto, obra de teatro o actividad y comentarlo juntas en el chat.'
                : 'Prueba a cambiar los filtros de arriba o haz clic en "Añadir Título" para proponer películas, series, libros o planes culturales.'}
            </p>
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
              className="inline-flex items-center space-x-2 px-4 py-2 mt-2 bg-gradient-to-r from-rose-500 to-purple-600 text-white font-bold rounded-xl shadow-md text-xs"
            >
              <Plus className="w-4 h-4" />
              <span>{filtroTipo === 'otro' ? 'Proponer Plan Cultural' : 'Añadir Título'}</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-5">
            {catalogoFiltrado.map((item) => {
              const promedio = calcularPromedio(item.reviews);
              const numReviews = item.reviews?.length || 0;
              const yoLaVi = miNombre ? contarVistasAmiga(item, miNombre) : false;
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
                    ) : (
                      <span
                        className={`absolute top-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded-md backdrop-blur-md border shadow-md ${platInfo.color}`}
                      >
                        {platInfo.nombre}
                      </span>
                    )}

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

                  {/* INFO Y BOTÓN */}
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

      {/* MODAL BÚSQUEDA / AÑADIR */}
      {modalBusquedaOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Search className="w-5 h-5 text-rose-400" />
                <h3 className="text-base font-bold text-white">Añadir a la Biblioteca</h3>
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
                    tipoBusquedaAPI === 'libro'
                      ? 'Escribe el título o autor del libro...'
                      : 'Escribe el nombre de la peli o serie...'
                  }
                  value={queryAPI}
                  onChange={(e) => setQueryAPI(e.target.value)}
                  className="flex-1 bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-rose-500"
                />
                <button
                  type="submit"
                  disabled={loadingAPI}
                  className="bg-rose-600 hover:bg-rose-500 text-white px-5 py-2.5 rounded-xl font-medium text-sm flex items-center space-x-2 transition disabled:opacity-50"
                >
                  {loadingAPI ? <span>Buscando...</span> : <span>Buscar</span>}
                </button>
              </form>

              <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                <span>¿Quieres proponer una exposición, concierto o plan?</span>
                <div className="flex items-center gap-3">
                  {tipoBusquedaAPI === 'libro' && queryAPI.trim() && (
                    <>
                      <a
                        href={`https://www.lecturalia.com/buscar?q=${encodeURIComponent(queryAPI)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-emerald-400 hover:underline font-semibold"
                      >
                        Buscar en Lecturalia ↗
                      </a>
                      <a
                        href={`https://www.casadellibro.com/?q=${encodeURIComponent(queryAPI)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-amber-400 hover:underline font-semibold"
                      >
                        Casa del Libro ↗
                      </a>
                    </>
                  )}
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
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
                      <select
                        value={item.plataforma}
                        onChange={(e) => {
                          const nuevaPlat = e.target.value;
                          setResultadosAPI((prev) =>
                            prev.map((it, i) => (i === idx ? { ...it, plataforma: nuevaPlat } : it))
                          );
                        }}
                        className="bg-slate-900 text-slate-200 text-xs rounded-xl px-2.5 py-1.5 border border-slate-700"
                      >
                        {(item.tipo === 'libro' ? PLATAFORMAS_LIBROS : PLATAFORMAS).map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.nombre}
                          </option>
                        ))}
                      </select>

                      <button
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

      {/* FORMULARIO MANUAL */}
      {modalNuevaManual && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-base font-bold text-white">
                {formManual.tipo === 'otro'
                  ? 'Proponer Exposición, Concierto u Otro Plan'
                  : 'Añadir Título Manualmente'}
              </h3>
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
                  <button
                    type="button"
                    onClick={() =>
                      setFormManual({ ...formManual, tipo: 'pelicula', plataforma: 'netflix' })
                    }
                    className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 border ${
                      formManual.tipo === 'pelicula'
                        ? 'bg-rose-600 border-rose-500 text-white'
                        : 'bg-slate-800 border-slate-700 text-slate-400'
                    }`}
                  >
                    <Film className="w-3.5 h-3.5" />
                    <span>Película</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setFormManual({ ...formManual, tipo: 'serie', plataforma: 'netflix' })
                    }
                    className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 border ${
                      formManual.tipo === 'serie'
                        ? 'bg-purple-600 border-purple-500 text-white'
                        : 'bg-slate-800 border-slate-700 text-slate-400'
                    }`}
                  >
                    <Tv className="w-3.5 h-3.5" />
                    <span>Serie</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setFormManual({ ...formManual, tipo: 'libro', plataforma: 'lo_tengo' })
                    }
                    className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 border ${
                      formManual.tipo === 'libro'
                        ? 'bg-emerald-600 border-emerald-500 text-white'
                        : 'bg-slate-800 border-slate-700 text-slate-400'
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Libro</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setFormManual({
                        ...formManual,
                        tipo: 'otro',
                        genero: 'Exposición / Concierto'
                      })
                    }
                    className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 border ${
                      formManual.tipo === 'otro'
                        ? 'bg-fuchsia-600 border-fuchsia-500 text-white'
                        : 'bg-slate-800 border-slate-700 text-slate-400'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Otros</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">
                  {formManual.tipo === 'otro' ? 'Nombre de la exposición, concierto o plan *' : 'Título *'}
                </label>
                <input
                  type="text"
                  required
                  placeholder={
                    formManual.tipo === 'otro'
                      ? 'Ej. Exposición Sorolla en Valencia / Concierto...'
                      : ''
                  }
                  value={formManual.titulo}
                  onChange={(e) => setFormManual({ ...formManual, titulo: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-rose-500"
                />
              </div>

              {formManual.tipo === 'libro' && (
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Autor / Autora</label>
                  <input
                    type="text"
                    placeholder="Ej. Isabel Allende"
                    value={formManual.director}
                    onChange={(e) => setFormManual({ ...formManual, director: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>
              )}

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

              {formManual.tipo === 'serie' && (
                <div className="p-3 bg-purple-950/40 border border-purple-800/40 rounded-2xl space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] text-slate-300 block mb-1">Nº Temporadas</label>
                      <input
                        type="number"
                        min="1"
                        value={formManual.temporadas}
                        onChange={(e) => setFormManual({ ...formManual, temporadas: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-300 block mb-1">Total Capítulos</label>
                      <input
                        type="number"
                        min="1"
                        value={formManual.capitulosTotales}
                        onChange={(e) => setFormManual({ ...formManual, capitulosTotales: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">
                    {formManual.tipo === 'otro' ? 'Fecha / Fechas' : 'Año'}
                  </label>
                  <input
                    type="text"
                    placeholder={formManual.tipo === 'otro' ? 'Ej. Hasta marzo / Viernes 20h' : ''}
                    value={formManual.year}
                    onChange={(e) => setFormManual({ ...formManual, year: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">
                    {formManual.tipo === 'otro' ? 'Lugar / Tipo' : 'Género'}
                  </label>
                  <input
                    type="text"
                    placeholder={formManual.tipo === 'otro' ? 'Ej. Museo / Teatro / Sala' : ''}
                    value={formManual.genero}
                    onChange={(e) => setFormManual({ ...formManual, genero: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">URL Imagen / Cartel (opcional)</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={formManual.poster}
                  onChange={(e) => setFormManual({ ...formManual, poster: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">
                  {formManual.tipo === 'otro' ? 'Detalles de la propuesta' : 'Sinopsis'}
                </label>
                <textarea
                  rows="3"
                  placeholder={
                    formManual.tipo === 'otro'
                      ? 'Cuéntales al grupo de qué va, dónde es o enlace...'
                      : ''
                  }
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

      {/* MODAL FICHA COMPLETA CON BOTONES DE REGRESO Y CAJA DE COMENTARIOS AMPLIA */}
      {modalDetalle && (
        <div
          onClick={() => setModalDetalle(null)}
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-start sm:items-center justify-center p-0 sm:p-4 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border-0 sm:border border-slate-800 rounded-none sm:rounded-3xl w-full max-w-2xl min-h-screen sm:min-h-0 overflow-hidden shadow-2xl relative sm:my-6 flex flex-col"
          >
            {/* BARRA SUPERIOR FIJA PARA VOLVER AL CATÁLOGO */}
            <div className="sticky top-0 z-30 bg-slate-950/95 backdrop-blur-md border-b border-rose-500/30 px-4 py-3 flex items-center justify-between shadow-lg">
              <button
                type="button"
                onClick={() => setModalDetalle(null)}
                className="flex items-center space-x-2 text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-rose-600 to-purple-600 hover:from-rose-500 hover:to-purple-500 px-4 py-2 rounded-xl shadow-md transition"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Volver al menú principal</span>
              </button>

              <button
                type="button"
                onClick={() => setModalDetalle(null)}
                className="text-slate-300 hover:text-white p-2 rounded-full bg-slate-800 border border-slate-700"
                title="Cerrar ficha"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col sm:flex-row">
              <div className="sm:w-2/5 relative bg-slate-800 shrink-0">
                <img
                  src={modalDetalle.poster}
                  alt={modalDetalle.titulo}
                  className="w-full h-64 sm:h-full object-cover sm:min-h-[260px]"
                  onError={(e) => {
                    e.target.src =
                      modalDetalle.tipo === 'otro'
                        ? 'https://images.unsplash.com/photo-1518998053901-5348d3961a04?w=500&q=80'
                        : 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=500&q=80';
                  }}
                />
              </div>

              <div className="sm:w-3/5 p-5 space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${
                        modalDetalle.tipo === 'otro'
                          ? 'bg-fuchsia-900/60 text-fuchsia-300 border-fuchsia-700'
                          : modalDetalle.tipo === 'libro'
                          ? 'bg-emerald-900/60 text-emerald-300 border-emerald-700'
                          : modalDetalle.tipo === 'serie'
                          ? 'bg-purple-900/60 text-purple-300 border-purple-700'
                          : 'bg-rose-900/60 text-rose-300 border-rose-700'
                      }`}
                    >
                      {modalDetalle.tipo === 'otro'
                        ? '✨ Otros / Plan Cultural'
                        : modalDetalle.tipo === 'libro'
                        ? '📚 Libro'
                        : modalDetalle.tipo === 'serie'
                        ? '📺 Serie'
                        : '🎬 Película'}
                    </span>

                    {modalDetalle.tipo !== 'otro' && (
                      <div className="flex items-center space-x-1">
                        <span className="text-[11px] text-slate-400">
                          {modalDetalle.tipo === 'libro' ? 'Estado:' : 'Plataforma:'}
                        </span>
                        <select
                          value={
                            modalDetalle.plataforma ||
                            (modalDetalle.tipo === 'libro' ? 'lo_tengo' : 'netflix')
                          }
                          onChange={(e) => cambiarPlataformaDB(modalDetalle.id, e.target.value)}
                          className="bg-slate-800 text-white text-xs font-bold rounded-lg px-2 py-0.5 border border-slate-700 focus:outline-none"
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

                  <h2 className="text-2xl font-bold text-white">{modalDetalle.titulo}</h2>
                  <p className="text-xs text-slate-400">
                    {modalDetalle.year ? `${modalDetalle.year} • ` : ''}
                    {modalDetalle.genero}
                    {modalDetalle.tipo !== 'otro' && (
                      <>
                        {' • '}
                        {modalDetalle.tipo === 'libro' ? 'Autor/a:' : 'Dir:'}{' '}
                        {modalDetalle.director || 'Desconocido'}
                      </>
                    )}
                    {' • Propuesto por '}
                    <strong className="text-rose-300">{modalDetalle.recomendadoPor}</strong>
                  </p>

                  {/* ARGUMENTO / SINOPSIS / DETALLES DEL PLAN */}
                  <div className="bg-slate-800/70 border border-slate-700/70 rounded-2xl p-3 space-y-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-rose-300 block">
                      {modalDetalle.tipo === 'otro'
                        ? '✨ Sobre esta propuesta'
                        : modalDetalle.tipo === 'libro'
                        ? '📖 Argumento del libro'
                        : '🎬 Sinopsis'}
                    </span>
                    <p className="text-xs text-slate-200 leading-relaxed whitespace-pre-line">
                      {modalDetalle.sinopsis || 'Sin descripción adicional.'}
                    </p>
                  </div>

                  {/* ENLACES DIRECTOS PARA LIBROS (LECTURALIA Y CASA DEL LIBRO) */}
                  {modalDetalle.tipo === 'libro' && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      <a
                        href={`https://www.lecturalia.com/buscar?q=${encodeURIComponent(modalDetalle.titulo)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] font-bold px-3 py-1.5 rounded-xl bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-600/40 transition"
                      >
                        📖 Ver ficha en Lecturalia ↗
                      </a>
                      <a
                        href={`https://www.casadellibro.com/?q=${encodeURIComponent(modalDetalle.titulo)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] font-bold px-3 py-1.5 rounded-xl bg-amber-950/80 hover:bg-amber-900 text-amber-300 border border-amber-600/40 transition"
                      >
                        🛒 Buscar en La Casa del Libro ↗
                      </a>
                    </div>
                  )}

                  {/* CHAT DE OPINIONES DEL GRUPO CON CAJA DE ESCRITURA AMPLIA */}
                  <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3.5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
                        💬 Chat de Opiniones (
                        {(modalDetalle.chat?.length || 0) + (modalDetalle.reviews?.length || 0)})
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setChatExpandido(!chatExpandido)}
                          className="text-[10px] bg-slate-800 hover:bg-slate-700 text-rose-300 border border-slate-700 px-2.5 py-1 rounded-lg font-semibold transition"
                        >
                          {chatExpandido ? '⤡ Contraer historial' : '⤢ Ampliar historial'}
                        </button>
                        {esRosa && modalDetalle.chat?.length > 0 && (
                          <button
                            type="button"
                            onClick={vaciarTodoElChat}
                            title="Vaciar todos los mensajes del chat (Solo Rosa)"
                            className="text-[10px] bg-red-950/70 hover:bg-red-900 text-red-300 border border-red-700/50 px-2 py-1 rounded-lg flex items-center gap-1 transition"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span className="hidden sm:inline">Vaciar</span>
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
                                <span className="text-[9px] opacity-60">{msg.hora}</span>
                                {esRosa && (
                                  <button
                                    type="button"
                                    onClick={() => eliminarMensajeChat(msg.id, false)}
                                    title="Borrar mensaje (Solo Rosa)"
                                    className="opacity-70 hover:opacity-100 hover:text-red-300 transition"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                            </div>
                            <p className="leading-snug break-words whitespace-pre-line">{msg.comentario}</p>
                          </div>
                        );
                      })}
                    </div>

                    {/* CAJA DE TEXTO AMPLIA PARA ESCRIBIR COMENTARIOS */}
                    <form onSubmit={enviarMensajeChat} className="space-y-2 pt-1">
                      <textarea
                        rows="4"
                        placeholder={`Escribe aquí tu comentario como ${amigaActual?.nombre}...`}
                        value={mensajeChat}
                        onChange={(e) => setMensajeChat(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 text-white text-sm rounded-2xl p-3.5 focus:outline-none focus:border-rose-500 resize-y leading-relaxed"
                      />
                      <div className="flex justify-end">
                        <button
                          type="submit"
                          disabled={!mensajeChat.trim()}
                          className="bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-white px-5 py-2.5 rounded-xl text-xs font-bold flex items-center space-x-2 transition shadow-md"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Enviar comentario</span>
                        </button>
                      </div>
                    </form>
                  </div>
                </div>

                {/* PIE DE FICHA: PUNTUAR (SOLO PELIS/SERIES/LIBROS), VOLVER Y ELIMINAR (SOLO ROSA) */}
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
                <h3 className="text-base font-bold text-white">¿Cómo usar la app con tus amigas?</h3>
              </div>
              <button onClick={() => setModalAyuda(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
              <div className="p-3 bg-purple-950/40 rounded-2xl border border-purple-800/40 space-y-1">
                <h4 className="font-bold text-purple-300 text-sm">1. Selección de Perfil</h4>
                <p>
                  Elige tu nombre al entrar o en la barra superior antes de marcar películas/libros o
                  escribir en el chat.
                </p>
              </div>

              <div className="p-3 bg-slate-800/80 rounded-2xl border border-slate-700 space-y-1">
                <h4 className="font-bold text-rose-300 text-sm">2. Pelis, Series y Libros</h4>
                <p>
                  En <strong>Añadir Título</strong> podéis buscar tanto películas y series como libros en
                  español, e indicar si un libro ya lo tenéis (<em>Lo tengo</em>) o toca buscarlo (
                  <em>Busquémoslo</em>).
                </p>
              </div>

              <div className="p-3 bg-slate-800/80 rounded-2xl border border-slate-700 space-y-1">
                <h4 className="font-bold text-amber-300 text-sm">3. Chat en tiempo real</h4>
                <p>
                  Entra en cualquier ficha para comentar en el chat del grupo (puedes ampliarlo con el
                  botón <strong>⤢ Ampliar chat</strong>) y pulsa <strong>← Volver al catálogo</strong>{' '}
                  para regresar.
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
