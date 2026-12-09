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
  updateDoc, 
  deleteDoc, 
  onSnapshot 
} from 'firebase/firestore';
import { 
  Film, 
  Tv, 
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
  Send
} from 'lucide-react';

// ==========================================
// CONFIGURACIÓN DE FIREBASE Y GLOBALES
// ==========================================
const MI_CONFIGURACION_FIREBASE = {
  apiKey: "AIzaSyATeOlfD-H1RD0WiOM71fFSd-S0X2XcOkc",
  authDomain: "cine-de-amigas.firebaseapp.com",
  projectId: "cine-de-amigas",
  storageBucket: "cine-de-amigas.firebasestorage.app",
  messagingSenderId: "160649790641",
  appId: "1:160649790641:web:e27212512397511ed90e90"
};

const firebaseConfig = typeof __firebase_config !== 'undefined' 
  ? JSON.parse(__firebase_config) 
  : MI_CONFIGURACION_FIREBASE;

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'cine-de-amigas-app';

// PLATAFORMAS DE STREAMING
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
  { nombre: 'Hermi', avatar: '🐱', color: 'bg-pink-600' },
  { nombre: 'Cris', avatar: '⭐', color: 'bg-purple-600' }
];

export default function App() {
  // Autenticación & Perfil activo
  const [user, setUser] = useState(null);
  const [amigaActual, setAmigaActual] = useState(null);
  const [perfilConfirmado, setPerfilConfirmado] = useState(false);
  const [cargandoPerfiles, setCargandoPerfiles] = useState(true);

  // Estados Base de Datos (Sincronizados)
  const [amigas, setAmigas] = useState([]);
  const [catalogo, setCatalogo] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filtros
  const [filtroTipo, setFiltroTipo] = useState('todos'); 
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

  // Reseña y Chat
  const [nuevaNota, setNuevaNota] = useState(5);
  const [nuevoComentario, setNuevoComentario] = useState('');
  const [mensajeChat, setMensajeChat] = useState('');

  // Progreso Serie
  const [progresoTexto, setProgresoTexto] = useState('');

  const esRosa = amigaActual?.nombre?.trim().toLowerCase() === 'rosa';

  // 1. INICIALIZACIÓN AUTH
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error("Error autenticando:", err);
      }
    };

    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (usr) => setUser(usr));
    return () => unsubscribe();
  }, []);

  // 2. SINCRONIZACIÓN DE AMIGAS (FIRESTORE)
  useEffect(() => {
    if (!user) return;

    const amigasRef = collection(db, 'artifacts', appId, 'public', 'data', 'amigas');
    let sembrando = false;

    const unsubscribe = onSnapshot(
      amigasRef,
      async (snapshot) => {
        const lista = [];
        snapshot.forEach((docSnap) => {
          lista.push({ id: docSnap.id, ...docSnap.data() });
        });

        if (lista.length === 0 && !sembrando && !localStorage.getItem('cine_amigas_seeded')) {
          sembrando = true;
          localStorage.setItem('cine_amigas_seeded', 'true');
          for (const amiga of AMIGAS_DEFAULT) {
            await addDoc(amigasRef, amiga);
          }
          sembrando = false;
        } else {
          const vistas = new Set();
          const listaUnica = lista.filter((a) => {
            const clave = (a.nombre || '').trim().toLowerCase();
            if (!clave || vistas.has(clave)) return false;
            vistas.add(clave);
            return true;
          });

          setAmigas(listaUnica);
          setCargandoPerfiles(false);

          setAmigaActual((prev) => {
            if (prev) {
              const actualizada = listaUnica.find(a => a.id === prev.id || a.nombre === prev.nombre);
              return actualizada || null;
            }
            return null;
          });
        }
      },
      (error) => {
        console.error("Error escuchando amigas:", error);
        setCargandoPerfiles(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  // 3. SINCRONIZACIÓN DEL CATÁLOGO (FIRESTORE)
  useEffect(() => {
    if (!user) return;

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
      },
      (error) => {
        console.error("Error leyendo Firestore:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  // CAMBIAR PERFIL DE AMIGA ACTIVA
  const seleccionarAmiga = (amiga) => {
    setAmigaActual(amiga);
    setPerfilConfirmado(true);
    if (amiga?.id) {
      localStorage.setItem('cine_amiga_perfil_id', amiga.id);
    }
  };

  // GESTIÓN DE INTEGRANTES
  const guardarAmiga = async (e) => {
    e.preventDefault();
    const nombreLimpio = formAmiga.nombre.trim();
    if (!nombreLimpio || !user) return;

    const yaExiste = amigas.some(
      a => a.nombre.trim().toLowerCase() === nombreLimpio.toLowerCase() && a.id !== editandoAmigaId
    );
    if (yaExiste) {
      alert(`Ya existe una integrante llamada "${nombreLimpio}" en el grupo.`);
      return;
    }

    try {
      const amigasRef = collection(db, 'artifacts', appId, 'public', 'data', 'amigas');

      if (editandoAmigaId) {
        const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'amigas', editandoAmigaId);
        await updateDoc(docRef, {
          nombre: nombreLimpio,
          avatar: formAmiga.avatar,
          color: formAmiga.color
        });
      } else {
        await addDoc(amigasRef, {
          nombre: nombreLimpio,
          avatar: formAmiga.avatar,
          color: formAmiga.color
        });
      }

      setFormAmiga({ id: '', nombre: '', avatar: '🌸', color: 'bg-pink-500' });
      setEditandoAmigaId(null);
    } catch (error) {
      console.error("Error guardando amiga:", error);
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
    if (!user) return;
    try {
      const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'amigas', amigaId);
      await deleteDoc(docRef);

      if (editandoAmigaId === amigaId) {
        setEditandoAmigaId(null);
        setFormAmiga({ id: '', nombre: '', avatar: '🌸', color: 'bg-pink-500' });
      }
    } catch (error) {
      console.error("Error eliminando amiga:", error);
    }
  };

  // TRADUCTOR AUTOMÁTICO DE SINOPSIS Y GÉNERO A ESPAÑOL
  const traducirAEspanol = async (texto) => {
    if (!texto || texto === "N/A" || texto === "Sin descripción disponible.") return texto;
    try {
      const res = await fetch(
        `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=es&dt=t&q=${encodeURIComponent(texto)}`
      );
      const data = await res.json();
      if (data && data[0]) {
        return data[0].map((fragmento) => fragmento[0]).join('');
      }
      return texto;
    } catch (e) {
      return texto;
    }
  };

  // BUSCADOR API EXTERNA
  const buscarContenidoAPI = async (e) => {
    e.preventDefault();
    if (!queryAPI.trim()) return;

    setLoadingAPI(true);
    try {
      const response = await fetch(`https://www.omdbapi.com/?apikey=trilogy&s=${encodeURIComponent(queryAPI)}`);
      const data = await response.json();

      if (data.Response === "True") {
        const formateados = await Promise.all(
          data.Search.slice(0, 6).map(async (item) => {
            try {
              const resDetalle = await fetch(`https://www.omdbapi.com/?apikey=trilogy&i=${item.imdbID}&plot=full`);
              const detalle = await resDetalle.json();
              const esSerie = detalle.Type === 'series';

              const sinopsisOriginal = detalle.Plot && detalle.Plot !== "N/A" ? detalle.Plot : "Sin descripción disponible.";
              const generoOriginal = detalle.Genre && detalle.Genre !== "N/A" ? detalle.Genre : "Drama / Comedia";

              const [sinopsisEs, generoEs] = await Promise.all([
                traducirAEspanol(sinopsisOriginal),
                traducirAEspanol(generoOriginal)
              ]);

              return {
                titulo: detalle.Title || item.Title,
                tipo: esSerie ? 'serie' : 'pelicula',
                year: detalle.Year || item.Year,
                genero: generoEs,
                director: detalle.Director !== "N/A" ? detalle.Director : "Desconocido",
                temporadas: esSerie ? (parseInt(detalle.totalSeasons) || 1) : 0,
                capitulosTotales: esSerie ? ((parseInt(detalle.totalSeasons) || 1) * 10) : 0,
                plataforma: 'netflix',
                sinopsis: sinopsisEs,
                poster: detalle.Poster !== "N/A" && detalle.Poster.startsWith('http') 
                  ? detalle.Poster 
                  : "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=500&q=80"
              };
            } catch (err) {
              return {
                titulo: item.Title,
                tipo: item.Type === 'series' ? 'serie' : 'pelicula',
                year: item.Year,
                genero: "General",
                director: "Desconocido",
                temporadas: item.Type === 'series' ? 1 : 0,
                capitulosTotales: item.Type === 'series' ? 10 : 0,
                plataforma: 'netflix',
                sinopsis: "Añadido desde la búsqueda.",
                poster: item.Poster !== "N/A" && item.Poster.startsWith('http') ? item.Poster : "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=500&q=80"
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
            genero: "Cine / Serie",
            director: "Creador",
            temporadas: 0,
            capitulosTotales: 0,
            plataforma: 'netflix',
            sinopsis: `Añadir "${queryAPI}" a la lista compartida.`,
            poster: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=500&q=80"
          }
        ]);
      }
    } catch (err) {
      console.error("Error buscando en API:", err);
    } finally {
      setLoadingAPI(false);
    }
  };

  // GUARDAR EN FIRESTORE
  const agregarItemDB = async (nuevoItem) => {
    if (!user) return;
    try {
      const itemsRef = collection(db, 'artifacts', appId, 'public', 'data', 'peliculas');
      await addDoc(itemsRef, {
        ...nuevoItem,
        recomendadoPor: amigaActual ? amigaActual.nombre : 'Amiga',
        vistasPorUsuario: {},
        progresos: {},
        reviews: [],
        chat: [],
        creadoEn: new Date().toISOString()
      });
      setModalBusquedaOpen(false);
      setModalNuevaManual(false);
      setResultadosAPI([]);
      setQueryAPI('');
    } catch (error) {
      console.error("Error guardando elemento:", error);
    }
  };

  // CAMBIAR VISTO / PENDIENTES
  const toggleMiEstadoVista = async (item, e) => {
    if (e) e.stopPropagation();
    if (!user || !amigaActual) return;

    try {
      const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'peliculas', item.id);
      const vistasActuales = item.vistasPorUsuario || {};
      const estadoPrevio = !!vistasActuales[amigaActual.nombre];

      const nuevasVistas = {
        ...vistasActuales,
        [amigaActual.nombre]: !estadoPrevio
      };

      await updateDoc(docRef, { vistasPorUsuario: nuevasVistas });

      if (modalDetalle?.id === item.id) {
        setModalDetalle(prev => prev ? { ...prev, vistasPorUsuario: nuevasVistas } : null);
      }
    } catch (error) {
      console.error("Error cambiando estado visto:", error);
    }
  };

  // ACTUALIZAR PLATAFORMA
  const cambiarPlataformaDB = async (itemId, nuevaPlataforma) => {
    if (!user) return;
    try {
      const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'peliculas', itemId);
      await updateDoc(docRef, { plataforma: nuevaPlataforma });
      if (modalDetalle?.id === itemId) {
        setModalDetalle(prev => prev ? { ...prev, plataforma: nuevaPlataforma } : null);
      }
    } catch (error) {
      console.error("Error cambiando plataforma:", error);
    }
  };

  // ACTUALIZAR PROGRESO SERIE
  const guardarProgreso = async (itemId) => {
    if (!user || !amigaActual) return;
    try {
      const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'peliculas', itemId);
      const progresosPrevios = modalDetalle?.progresos || {};
      
      const nuevosProgresos = {
        ...progresosPrevios,
        [amigaActual.nombre]: progresoTexto
      };

      await updateDoc(docRef, { progresos: nuevosProgresos });
      setModalDetalle(prev => prev ? { ...prev, progresos: nuevosProgresos } : null);
      setProgresoTexto('');
    } catch (error) {
      console.error("Error guardando progreso:", error);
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
    const reviewsFiltradas = reviewsExistentes.filter(r => r.usuario !== amigaActual.nombre);
    const reviewsActualizadas = [...reviewsFiltradas, reviewObj];

    try {
      const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'peliculas', modalReview.id);
      await updateDoc(docRef, { reviews: reviewsActualizadas });
      setModalReview(null);
      setNuevoComentario('');
      setNuevaNota(5);
    } catch (error) {
      console.error("Error guardando reseña:", error);
    }
  };

  // ENVIAR MENSAJE AL CHAT DE OPINIONES
  const enviarMensajeChat = async (e) => {
    e.preventDefault();
    if (!modalDetalle || !amigaActual || !user || !mensajeChat.trim()) return;

    const nuevoMsg = {
      id: Date.now().toString(),
      usuario: amigaActual.nombre,
      avatar: amigaActual.avatar || '🌸',
      color: amigaActual.color || 'bg-rose-500',
      comentario: mensajeChat.trim(),
      hora: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const mensajesExistentes = modalDetalle.chat || [];
    const chatActualizado = [...mensajesExistentes, nuevoMsg];

    try {
      const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'peliculas', modalDetalle.id);
      await updateDoc(docRef, { chat: chatActualizado });
      setModalDetalle(prev => prev ? { ...prev, chat: chatActualizado } : null);
      setMensajeChat('');
    } catch (error) {
      console.error("Error enviando mensaje al chat:", error);
    }
  };

  // ELIMINAR MENSAJE DEL CHAT O RESEÑA (EXCLUSIVO PARA ROSA)
  const eliminarMensajeChat = async (mensajeId, esReview = false) => {
    if (!modalDetalle || !user || !esRosa) return;

    try {
      const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'peliculas', modalDetalle.id);
      if (esReview) {
        const reviewsActualizadas = (modalDetalle.reviews || []).filter(r => r.id !== mensajeId);
        await updateDoc(docRef, { reviews: reviewsActualizadas });
        setModalDetalle(prev => prev ? { ...prev, reviews: reviewsActualizadas } : null);
      } else {
        const chatActualizado = (modalDetalle.chat || []).filter(m => m.id !== mensajeId);
        await updateDoc(docRef, { chat: chatActualizado });
        setModalDetalle(prev => prev ? { ...prev, chat: chatActualizado } : null);
      }
    } catch (error) {
      console.error("Error eliminando mensaje del chat:", error);
    }
  };

  // VACIAR TODO EL CHAT DE OPINIONES (EXCLUSIVO PARA ROSA)
  const vaciarTodoElChat = async () => {
    if (!modalDetalle || !user || !esRosa) return;

    try {
      const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'peliculas', modalDetalle.id);
      await updateDoc(docRef, { chat: [] });
      setModalDetalle(prev => prev ? { ...prev, chat: [] } : null);
    } catch (error) {
      console.error("Error vaciando todo el chat:", error);
    }
  };

  // ELIMINAR INDIVIDUAL (EXCLUSIVO PARA ROSA)
  const eliminarItem = async (itemId, e) => {
    if (e) e.stopPropagation();
    if (!user || !esRosa) return;
    try {
      const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'peliculas', itemId);
      await deleteDoc(docRef);
      if (modalDetalle?.id === itemId) setModalDetalle(null);
    } catch (error) {
      console.error("Error eliminando:", error);
    }
  };

  const calcularPromedio = (reviews = []) => {
    if (reviews.length === 0) return 0;
    const suma = reviews.reduce((acc, curr) => acc + curr.nota, 0);
    return (suma / reviews.length).toFixed(1);
  };

  const getPlataformaInfo = (platId) => {
    return PLATAFORMAS.find(p => p.id === platId) || PLATAFORMAS[0];
  };

  const miNombre = amigaActual?.nombre;
  
  const contarVistasAmiga = (item, nombre) => {
    return !!(item.vistasPorUsuario && item.vistasPorUsuario[nombre]);
  };

  const totalVistasGrupo = (item) => {
    if (!item.vistasPorUsuario) return 0;
    return Object.values(item.vistasPorUsuario).filter(Boolean).length;
  };

  // FILTRADO DE CATÁLOGO
  const generosDisponibles = Array.from(new Set(catalogo.flatMap(p => p.genero?.split('/') || []))).map(g => g.trim());

  const catalogoFiltrado = catalogo.filter(item => {
    if (filtroTipo === 'pelicula' && item.tipo !== 'pelicula') return false;
    if (filtroTipo === 'serie' && item.tipo !== 'serie') return false;

    if (filtroPlataforma !== 'todas' && item.plataforma !== filtroPlataforma) return false;

    const yoLaVi = miNombre ? contarVistasAmiga(item, miNombre) : false;
    const cuantasLaVieron = totalVistasGrupo(item);

    if (filtroEstado === 'mis_pendientes' && yoLaVi) return false;
    if (filtroEstado === 'mis_vistas' && !yoLaVi) return false;
    if (filtroEstado === 'nadie_ha_visto' && cuantasLaVieron > 0) return false;
    if (filtroEstado === 'todas_vistas' && cuantasLaVieron < amigas.length) return false;

    if (filtroGenero !== 'todos' && (!item.genero || !item.genero.includes(filtroGenero))) return false;

    if (busquedaLocal.trim()) {
      const q = busquedaLocal.toLowerCase();
      const coincideTitulo = item.titulo?.toLowerCase().includes(q);
      const coincideDirector = item.director?.toLowerCase().includes(q);
      const coincideRecomendador = item.recomendadoPor?.toLowerCase().includes(q);
      return coincideTitulo || coincideDirector || coincideRecomendador;
    }

    return true;
  }).sort((a, b) => {
    if (ordenacion === 'nota') return calcularPromedio(b.reviews) - calcularPromedio(a.reviews);
    return new Date(b.creadoEn || 0) - new Date(a.creadoEn || 0);
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-rose-500 selection:text-white pb-16">
      
      {/* PANTALLA INICIAL DE SELECCIÓN DE PERFIL ("¿QUIÉN ERES HOY?") */}
      {!perfilConfirmado ? (
        <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6">
          <div className="max-w-3xl w-full text-center space-y-8 my-auto">
            <div className="space-y-3">
              <div className="inline-flex p-4 bg-gradient-to-tr from-rose-500 to-purple-600 rounded-3xl shadow-xl shadow-rose-500/25 text-white mb-2">
                <Film className="w-10 h-10" />
              </div>
              <h1 className="text-3xl sm:text-5xl font-black bg-gradient-to-r from-rose-300 via-pink-200 to-purple-300 bg-clip-text text-transparent">
                Cine de Amigas 🎬🍿
              </h1>
              <p className="text-slate-200 text-lg sm:text-xl font-semibold">
                ¿Quién está viendo hoy? Toca tu nombre para entrar
              </p>
            </div>

            {cargandoPerfiles || amigas.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 space-y-3">
                <div className="w-9 h-9 border-4 border-rose-500/30 border-t-rose-500 rounded-full animate-spin"></div>
                <p className="text-slate-400 text-sm">Preparando perfiles del grupo...</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 sm:gap-5">
                {amigas.map((amiga) => (
                  <button
                    key={amiga.id}
                    onClick={() => seleccionarAmiga(amiga)}
                    className="group flex flex-col items-center p-4 bg-slate-900/90 hover:bg-slate-800 border-2 border-slate-800 hover:border-rose-500 rounded-3xl transition-all duration-200 transform hover:-translate-y-1.5 shadow-lg"
                  >
                    <div className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl ${amiga.color || 'bg-rose-500'} flex items-center justify-center text-3xl sm:text-4xl shadow-md group-hover:scale-110 transition-transform mb-3`}>
                      {amiga.avatar || '🌸'}
                    </div>
                    <span className="font-bold text-sm sm:text-base text-slate-200 group-hover:text-white">
                      {amiga.nombre}
                    </span>
                  </button>
                ))}
              </div>
            )}

            <div className="pt-4">
              <button
                onClick={() => setModalGestionAmigas(true)}
                className="inline-flex items-center space-x-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-rose-300 rounded-2xl border border-slate-800 text-xs font-semibold transition"
              >
                <UserPlus className="w-4 h-4" />
                <span>Añadir o editar integrantes del grupo</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
      <>
      {/* HEADER */}
      <header className="relative bg-gradient-to-r from-rose-950 via-purple-950 to-slate-900 border-b border-rose-900/30 sticky top-0 z-30 backdrop-blur-md bg-opacity-95 shadow-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-gradient-to-tr from-rose-500 to-purple-600 rounded-2xl shadow-lg shadow-rose-500/20 text-white">
                <Film className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-black bg-gradient-to-r from-rose-300 via-pink-200 to-purple-300 bg-clip-text text-transparent tracking-tight">
                  Cine de Amigas 🎬🍿
                </h1>
                <p className="text-[11px] text-rose-300/70 font-medium">Lista compartida & streaming en grupo</p>
              </div>
            </div>

            {/* Perfil Amiga + Botón Gestionar Integrantes */}
            <div className="flex items-center space-x-2 bg-slate-900/90 p-1.5 rounded-2xl border border-rose-900/30 overflow-x-auto">
              <button
                onClick={() => setPerfilConfirmado(false)}
                title="Volver a la pantalla de selección de perfil"
                className="text-xs text-rose-300 hover:text-white font-semibold pl-2 pr-1 underline decoration-rose-500/50 shrink-0"
              >
                Cambiar perfil:
              </button>
              
              <div className="flex items-center space-x-1">
                {amigas.map((amiga) => (
                  <button
                    key={amiga.id}
                    onClick={() => seleccionarAmiga(amiga)}
                    className={`flex items-center space-x-1 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 shrink-0 ${
                      amigaActual?.id === amiga.id
                        ? `${amiga.color || 'bg-rose-500'} text-white shadow-md ring-2 ring-white/30 scale-105`
                        : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    <span>{amiga.avatar || '🌸'}</span>
                    <span>{amiga.nombre}</span>
                  </button>
                ))}

                <button
                  onClick={() => setModalGestionAmigas(true)}
                  title="Añadir o editar amigas"
                  className="p-1.5 bg-purple-900/50 hover:bg-purple-800 text-purple-300 rounded-xl border border-purple-500/30 text-xs flex items-center gap-1 transition shrink-0"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span className="text-[11px] font-bold pr-1">Gestionar Amigas</span>
                </button>
              </div>
            </div>

            {/* Acciones Header */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setModalAyuda(true)}
                title="¿Cómo compartir con mis amigas?"
                className="p-2 bg-slate-800 hover:bg-slate-700 text-purple-300 rounded-xl border border-purple-500/30 text-xs flex items-center gap-1.5 font-medium transition"
              >
                <HelpCircle className="w-4 h-4 text-purple-400" />
                <span className="hidden sm:inline">¿Cómo funciona?</span>
              </button>

              <button
                onClick={() => setModalBusquedaOpen(true)}
                className="flex items-center justify-center space-x-2 px-4 py-2 bg-gradient-to-r from-rose-500 to-purple-600 hover:from-rose-600 hover:to-purple-700 text-white font-bold rounded-xl shadow-lg shadow-rose-500/25 transition transform hover:-translate-y-0.5 text-xs"
              >
                <Plus className="w-4 h-4" />
                <span>Añadir Título</span>
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* CONTENIDO PRINCIPAL */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">

        {/* BARRA DE FILTROS */}
        <section className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 shadow-xl space-y-4">
          
          {/* Fila 1: Filtro por Plataformas */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Tv2 className="w-3.5 h-3.5 text-purple-400" />
              Filtrar por Plataforma de Streaming:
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
                Todas las Plataformas
              </button>
              {PLATAFORMAS.map((plat) => (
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

          {/* Fila 2: Buscador, Tipo y Estado Personal */}
          <div className="flex flex-col lg:flex-row gap-3 items-center justify-between">
            
            <div className="relative w-full lg:w-56">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar título..."
                value={busquedaLocal}
                onChange={(e) => setBusquedaLocal(e.target.value)}
                className="w-full bg-slate-800 text-slate-100 text-xs rounded-xl pl-9 pr-3 py-2 border border-slate-700 focus:outline-none focus:border-rose-500 transition"
              />
            </div>

            <div className="flex items-center bg-slate-800 p-1 rounded-xl border border-slate-700 w-full lg:w-auto justify-center">
              {[
                { id: 'todos', label: 'Todo', icon: Layers },
                { id: 'pelicula', label: 'Películas', icon: Film },
                { id: 'serie', label: 'Series', icon: Tv }
              ].map(t => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    onClick={() => setFiltroTipo(t.id)}
                    className={`flex items-center space-x-1 px-3 py-1 rounded-lg text-xs font-medium transition ${
                      filtroTipo === t.id
                        ? 'bg-gradient-to-r from-rose-500 to-purple-600 text-white shadow'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-1.5 w-full lg:w-auto">
              {[
                { id: 'mis_pendientes', label: `Pendientes (${amigaActual?.nombre || 'Yo'})`, icon: Clock },
                { id: 'mis_vistas', label: `Mis Vistas`, icon: CheckCircle },
                { id: 'todas', label: 'Todas las del Grupo', icon: Bookmark },
                { id: 'nadie_ha_visto', label: 'Nadie ha visto', icon: Users }
              ].map(tab => {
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

            <div className="flex items-center space-x-2 w-full lg:w-auto justify-end">
              <select
                value={filtroGenero}
                onChange={(e) => setFiltroGenero(e.target.value)}
                className="bg-slate-800 text-slate-300 text-xs rounded-xl px-2.5 py-1.5 border border-slate-700 focus:outline-none"
              >
                <option value="todos">Todos Géneros</option>
                {generosDisponibles.map(g => (
                  <option key={g} value={g}>{g}</option>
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
            <h3 className="text-lg font-bold text-slate-300">Aún no hay títulos guardados</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              El catálogo está totalmente listo. Haz clic en <strong>"Añadir Título"</strong> en la parte superior para registrar vuestras películas y series recomendadas.
            </p>
            <button
              onClick={() => setModalBusquedaOpen(true)}
              className="inline-flex items-center space-x-2 px-4 py-2 mt-2 bg-gradient-to-r from-rose-500 to-purple-600 text-white font-bold rounded-xl shadow-md text-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Añadir Primera Película o Serie</span>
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
              const platInfo = getPlataformaInfo(item.plataforma);

              return (
                <div
                  key={item.id}
                  onClick={() => setModalDetalle(item)}
                  className="group relative bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 hover:border-rose-500/50 transition-all duration-300 hover:shadow-xl hover:shadow-rose-500/10 cursor-pointer flex flex-col justify-between"
                >
                  {/* PÓSTER */}
                  <div className="relative aspect-[2/3] overflow-hidden bg-slate-800">
                    <img
                      src={item.poster}
                      alt={item.titulo}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=500&q=80'; }}
                    />
                    
                    <span className={`absolute top-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded-md backdrop-blur-md border shadow-md ${platInfo.color}`}>
                      {platInfo.nombre}
                    </span>

                    <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-transparent p-2.5 pt-8 flex items-end justify-between">
                      <div className="flex items-center space-x-1 text-amber-400 text-xs font-bold">
                        <Star className="w-3.5 h-3.5 fill-amber-400" />
                        <span>{promedio > 0 ? promedio : '-'}</span>
                        <span className="text-[10px] text-slate-400">({numReviews})</span>
                      </div>
                      
                      <span className="text-[10px] text-rose-300 bg-rose-950/90 px-2 py-0.5 rounded-full border border-rose-800/40 truncate max-w-[85px]">
                        {item.recomendadoPor}
                      </span>
                    </div>
                  </div>

                  {/* INFO Y BOTÓN VISTA PERSONAL */}
                  <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-[10px] text-slate-400 mb-0.5">
                        <span className="font-semibold text-purple-400">
                          {esSerie ? `TV • ${item.temporadas || 1} Temp` : 'Película'}
                        </span>
                        <span>{item.year}</span>
                      </div>

                      <h3 className="font-bold text-sm text-slate-100 group-hover:text-rose-300 transition line-clamp-1">
                        {item.titulo}
                      </h3>
                      <p className="text-[11px] text-slate-400 line-clamp-1">{item.genero}</p>
                    </div>

                    <div className="pt-2 border-t border-slate-800/70 space-y-1.5">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="text-slate-400 flex items-center gap-1">
                          <Users className="w-3 h-3 text-slate-500" />
                          Vistas: <strong className="text-white">{cuantasLaVieron}/{amigas.length}</strong>
                        </span>

                        {esRosa && (
                          <button
                            onClick={(e) => eliminarItem(item.id, e)}
                            title="Eliminar de la lista (Solo Rosa)"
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
                            <span>¡Ya la vi! ({amigaActual?.nombre})</span>
                          </>
                        ) : (
                          <>
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            <span>Marcar vista</span>
                          </>
                        )}
                      </button>
                    </div>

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

            {/* Formulario Añadir / Editar */}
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
                    {COLORES_AMIGA.map(c => (
                      <option key={c.class} value={c.class}>{c.nombre}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Elige un Avatar / Icono</label>
                <div className="flex flex-wrap gap-1.5">
                  {AVATARES_DISPONIBLES.map(av => (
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

            {/* Lista de Integrantes Actuales */}
            <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
              <h4 className="text-xs font-bold text-slate-400">Integrantes del grupo ({amigas.length}):</h4>
              
              {amigas.map((amiga) => (
                <div
                  key={amiga.id}
                  className="flex items-center justify-between bg-slate-800/50 p-2.5 rounded-xl border border-slate-700/50"
                >
                  <div className="flex items-center space-x-2">
                    <span className={`w-7 h-7 rounded-lg ${amiga.color || 'bg-rose-500'} flex items-center justify-center text-sm`}>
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
                <h3 className="text-base font-bold text-white">Buscador de Cine & Series</h3>
              </div>
              <button 
                onClick={() => setModalBusquedaOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-6 space-y-4 overflow-y-auto">
              <form onSubmit={buscarContenidoAPI} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Escribe el nombre de la peli o serie..."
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
                <span>¿Prefieres introducirlo manualmente?</span>
                <button
                  onClick={() => {
                    setModalBusquedaOpen(false);
                    setModalNuevaManual(true);
                  }}
                  className="text-rose-400 hover:underline font-semibold flex items-center space-x-1"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Añadir manualmente</span>
                </button>
              </div>

              <div className="space-y-3 pt-2">
                {resultadosAPI.map((item, idx) => (
                  <div 
                    key={idx}
                    className="flex flex-col bg-slate-800/60 p-3.5 rounded-2xl border border-slate-700/60 gap-3"
                  >
                    <div className="flex items-start space-x-3 min-w-0">
                      <img 
                        src={item.poster} 
                        alt={item.titulo} 
                        className="w-14 h-20 object-cover rounded-lg shrink-0 bg-slate-700" 
                        onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=500&q=80'; }}
                      />
                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase ${
                            item.tipo === 'serie' ? 'bg-purple-900/80 text-purple-200' : 'bg-rose-900/80 text-rose-200'
                          }`}>
                            {item.tipo === 'serie' ? `Serie (${item.temporadas || 1} Temp)` : 'Película'}
                          </span>
                          <span className="text-xs text-slate-400">{item.year}</span>
                        </div>
                        <h4 className="font-bold text-sm text-white truncate">{item.titulo}</h4>
                        <p className="text-[11px] text-slate-400">{item.genero}</p>
                        <p className="text-[11px] text-slate-300 line-clamp-2 leading-relaxed pt-0.5">
                          {item.sinopsis}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-700/50">
                      <div className="flex items-center space-x-1.5">
                        <span className="text-[11px] text-slate-400">¿Qué es?:</span>
                        <select
                          value={item.tipo}
                          onChange={(e) => {
                            const nuevoTipo = e.target.value;
                            setResultadosAPI(prev => prev.map((it, i) => i === idx ? { 
                              ...it, 
                              tipo: nuevoTipo,
                              temporadas: nuevoTipo === 'serie' ? (it.temporadas || 1) : 0,
                              capitulosTotales: nuevoTipo === 'serie' ? (it.capitulosTotales || 10) : 0
                            } : it));
                          }}
                          className="bg-slate-900 text-rose-300 font-semibold text-xs rounded-xl px-2.5 py-1.5 border border-slate-700 focus:outline-none focus:border-rose-500"
                        >
                          <option value="pelicula">🎬 Película</option>
                          <option value="serie">📺 Serie</option>
                        </select>
                      </div>

                      <div className="flex items-center space-x-2 ml-auto">
                        <select
                          value={item.plataforma}
                          onChange={(e) => {
                            const nuevaPlat = e.target.value;
                            setResultadosAPI(prev => prev.map((it, i) => i === idx ? { ...it, plataforma: nuevaPlat } : it));
                          }}
                          className="bg-slate-900 text-slate-200 text-xs rounded-xl px-2.5 py-1.5 border border-slate-700"
                        >
                          {PLATAFORMAS.map(p => (
                            <option key={p.id} value={p.id}>{p.nombre}</option>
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
              <h3 className="text-base font-bold text-white">Añadir Título Manualmente</h3>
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
                  poster: formManual.poster || 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=500&q=80'
                });
              }}
              className="p-5 space-y-4"
            >
              <div>
                <label className="text-xs text-slate-400 block mb-1">Tipo de Contenido *</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormManual({ ...formManual, tipo: 'pelicula' })}
                    className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center space-x-2 border ${
                      formManual.tipo === 'pelicula'
                        ? 'bg-rose-600 border-rose-500 text-white'
                        : 'bg-slate-800 border-slate-700 text-slate-400'
                    }`}
                  >
                    <Film className="w-4 h-4" />
                    <span>Película</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFormManual({ ...formManual, tipo: 'serie' })}
                    className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center space-x-2 border ${
                      formManual.tipo === 'serie'
                        ? 'bg-purple-600 border-purple-500 text-white'
                        : 'bg-slate-800 border-slate-700 text-slate-400'
                    }`}
                  >
                    <Tv className="w-4 h-4" />
                    <span>Serie de TV</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Título *</label>
                <input
                  type="text"
                  required
                  value={formManual.titulo}
                  onChange={(e) => setFormManual({...formManual, titulo: e.target.value})}
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Plataforma *</label>
                <select
                  value={formManual.plataforma}
                  onChange={(e) => setFormManual({...formManual, plataforma: e.target.value})}
                  className="w-full bg-slate-800 border border-slate-700 text-white text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-purple-500"
                >
                  {PLATAFORMAS.map(p => (
                    <option key={p.id} value={p.id}>{p.nombre}</option>
                  ))}
                </select>
              </div>

              {formManual.tipo === 'serie' && (
                <div className="p-3 bg-purple-950/40 border border-purple-800/40 rounded-2xl space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] text-slate-300 block mb-1">Nº Temporadas</label>
                      <input
                        type="number"
                        min="1"
                        value={formManual.temporadas}
                        onChange={(e) => setFormManual({...formManual, temporadas: e.target.value})}
                        className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-300 block mb-1">Total Capítulos</label>
                      <input
                        type="number"
                        min="1"
                        value={formManual.capitulosTotales}
                        onChange={(e) => setFormManual({...formManual, capitulosTotales: e.target.value})}
                        className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Año</label>
                  <input
                    type="text"
                    value={formManual.year}
                    onChange={(e) => setFormManual({...formManual, year: e.target.value})}
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Género</label>
                  <input
                    type="text"
                    value={formManual.genero}
                    onChange={(e) => setFormManual({...formManual, genero: e.target.value})}
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">URL Póster</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={formManual.poster}
                  onChange={(e) => setFormManual({...formManual, poster: e.target.value})}
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Sinopsis</label>
                <textarea
                  rows="2"
                  value={formManual.sinopsis}
                  onChange={(e) => setFormManual({...formManual, sinopsis: e.target.value})}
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

      {/* MODAL FICHA COMPLETA */}
      {modalDetalle && (
        <div 
          onClick={() => setModalDetalle(null)}
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl relative my-2 sm:my-8"
          >
            {/* BARRA SUPERIOR FIJA PARA VOLVER AL MENÚ/CATÁLOGO */}
            <div className="sticky top-0 z-20 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 px-4 py-3 flex items-center justify-between">
              <button
                onClick={() => setModalDetalle(null)}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-slate-800 hover:bg-rose-600 text-white text-xs font-bold rounded-xl transition"
              >
                <span>← Volver al catálogo</span>
              </button>
              <button 
                onClick={() => setModalDetalle(null)}
                title="Cerrar ficha"
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white p-1.5 rounded-full transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col sm:flex-row">
              <div className="sm:w-2/5 relative bg-slate-800 shrink-0">
                <img 
                  src={modalDetalle.poster} 
                  alt={modalDetalle.titulo}
                  className="w-full h-56 sm:h-full object-cover sm:min-h-[260px]"
                  onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=500&q=80'; }}
                />
              </div>

              <div className="sm:w-3/5 p-5 space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${
                      modalDetalle.tipo === 'serie'
                        ? 'bg-purple-900/60 text-purple-300 border-purple-700'
                        : 'bg-rose-900/60 text-rose-300 border-rose-700'
                    }`}>
                      {modalDetalle.tipo === 'serie' ? '📺 Serie' : '🎬 Película'}
                    </span>

                    <div className="flex items-center space-x-1">
                      <span className="text-[11px] text-slate-400">Plataforma:</span>
                      <select
                        value={modalDetalle.plataforma || 'netflix'}
                        onChange={(e) => cambiarPlataformaDB(modalDetalle.id, e.target.value)}
                        className="bg-slate-800 text-white text-xs font-bold rounded-lg px-2 py-0.5 border border-slate-700 focus:outline-none"
                      >
                        {PLATAFORMAS.map(p => (
                          <option key={p.id} value={p.id}>{p.nombre}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <h2 className="text-2xl font-bold text-white">{modalDetalle.titulo}</h2>
                  <p className="text-xs text-slate-400">
                    {modalDetalle.year} • {modalDetalle.genero} • Dir: {modalDetalle.director || 'Desconocido'}
                  </p>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    {modalDetalle.sinopsis}
                  </p>

                  {/* ESTADO DE CADA AMIGA */}
                  <div className="p-3 bg-slate-800/80 rounded-2xl border border-slate-700 space-y-2">
                    <span className="text-xs font-bold text-rose-300 flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" /> ¿Quién del grupo la ha visto?
                    </span>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 pt-1">
                      {amigas.map((amiga) => {
                        const laVio = contarVistasAmiga(modalDetalle, amiga.nombre);
                        return (
                          <div 
                            key={amiga.id}
                            className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-xl text-[11px] font-medium border ${
                              laVio 
                                ? 'bg-emerald-950/60 border-emerald-600/40 text-emerald-300' 
                                : 'bg-slate-900 border-slate-700/60 text-slate-400'
                            }`}
                          >
                            <span>{amiga.avatar || '🌸'}</span>
                            <span className="truncate">{amiga.nombre}:</span>
                            <span className="font-bold ml-auto">{laVio ? '✓ Sí' : '⏳ No'}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {modalDetalle.tipo === 'serie' && (
                    <div className="p-3 bg-purple-950/30 border border-purple-800/30 rounded-2xl space-y-2">
                      <span className="text-xs font-bold text-purple-300 flex items-center gap-1">
                        <PlayCircle className="w-3.5 h-3.5" /> Progreso de Capítulos
                      </span>

                      <div className="flex flex-wrap gap-1.5 text-[10px]">
                        {Object.entries(modalDetalle.progresos || {}).map(([nombre, cap]) => (
                          <span key={nombre} className="bg-slate-800 text-slate-200 px-2 py-0.5 rounded-md border border-slate-700">
                            <strong>{nombre}:</strong> {cap}
                          </span>
                        ))}
                      </div>

                      <div className="flex gap-2 pt-1">
                        <input
                          type="text"
                          placeholder={`Escribe tu episodio (${amigaActual?.nombre})...`}
                          value={progresoTexto}
                          onChange={(e) => setProgresoTexto(e.target.value)}
                          className="flex-1 bg-slate-900 border border-slate-700 text-white text-xs rounded-xl px-2.5 py-1 focus:outline-none"
                        />
                        <button
                          onClick={() => guardarProgreso(modalDetalle.id)}
                          className="bg-purple-600 hover:bg-purple-500 text-white text-xs px-3 py-1 rounded-xl font-medium"
                        >
                          Guardar
                        </button>
                      </div>
                    </div>
                  )}

                </div>

                {/* VALORACIÓN Y CHAT */}
                <div className="pt-3 border-t border-slate-800 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-semibold">Valoración Media:</span>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-amber-400 flex items-center gap-1">
                        <Star className="w-4 h-4 fill-amber-400" />
                        {calcularPromedio(modalDetalle.reviews)} / 5 ({modalDetalle.reviews?.length || 0})
                      </span>
                      <button
                        onClick={() => {
                          const item = modalDetalle;
                          setModalDetalle(null);
                          setModalReview(item);
                        }}
                        className="bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-[11px] px-2.5 py-1 rounded-lg font-semibold flex items-center space-x-1"
                      >
                        <Star className="w-3 h-3" />
                        <span>Puntuar</span>
                      </button>
                    </div>
                  </div>

                  {/* CHAT DE OPINIONES DEL GRUPO */}
                  <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-3 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
                        💬 Chat de Opiniones del Grupo
                      </span>
                      <div className="flex items-center gap-2">
                        {esRosa && modalDetalle.chat?.length > 0 && (
                          <button
                            type="button"
                            onClick={vaciarTodoElChat}
                            title="Vaciar todos los mensajes del chat (Solo Rosa)"
                            className="text-[10px] bg-red-950/70 hover:bg-red-900 text-red-300 border border-red-700/50 px-2 py-0.5 rounded-lg flex items-center gap-1 transition"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Vaciar chat</span>
                          </button>
                        )}
                        <span className="text-[10px] text-slate-500 hidden sm:inline">
                          Hablando como <strong className="text-slate-300">{amigaActual?.nombre}</strong>
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2 max-h-44 overflow-y-auto pr-1 flex flex-col">
                      {(!modalDetalle.chat || modalDetalle.chat.length === 0) && (!modalDetalle.reviews || modalDetalle.reviews.length === 0) ? (
                        <p className="text-[11px] text-slate-500 italic text-center py-4">
                          Aún no hay comentarios. ¡Rompe el hielo y di qué te ha parecido!
                        </p>
                      ) : (
                        <>
                          {modalDetalle.reviews?.map((rev) => (
                            <div key={rev.id} className="bg-slate-800/70 p-2 rounded-xl border border-amber-500/20 space-y-0.5 self-start max-w-[90%]">
                              <div className="flex items-center justify-between gap-2 text-[10px]">
                                <span className="font-bold text-amber-300">⭐ {rev.usuario} ({rev.nota}/5)</span>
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
                              {rev.comentario && <p className="text-[11px] text-slate-200">{rev.comentario}</p>}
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
                                <p className="leading-snug break-words">{msg.comentario}</p>
                              </div>
                            );
                          })}
                        </>
                      )}
                    </div>

                    <form onSubmit={enviarMensajeChat} className="flex gap-1.5 pt-1">
                      <input
                        type="text"
                        placeholder={`Escribe un mensaje como ${amigaActual?.nombre || 'amiga'}...`}
                        value={mensajeChat}
                        onChange={(e) => setMensajeChat(e.target.value)}
                        className="flex-1 bg-slate-900 border border-slate-700 text-white text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-rose-500"
                      />
                      <button
                        type="submit"
                        disabled={!mensajeChat.trim()}
                        className="bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-white px-3 py-2 rounded-xl flex items-center justify-center transition"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  </div>

                  {esRosa && (
                    <div className="flex items-center justify-end pt-1">
                      <button
                        onClick={(e) => eliminarItem(modalDetalle.id, e)}
                        className="text-slate-500 hover:text-red-400 p-1.5 flex items-center space-x-1 text-xs"
                        title="Eliminar de la lista (Solo Rosa)"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Eliminar título</span>
                      </button>
                    </div>
                  )}

                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* MODAL RESEÑA */}
      {modalReview && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl p-6 space-y-4">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white">Opinar sobre</h3>
                <p className="text-xs text-rose-300">{modalReview.titulo}</p>
              </div>
              <button onClick={() => setModalReview(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={guardarResena} className="space-y-4">
              <div className="flex flex-col items-center space-y-2 py-2">
                <span className="text-xs text-slate-400">Puntuación de <strong className="text-rose-300">{amigaActual?.nombre}</strong>:</span>
                <div className="flex items-center space-x-2">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setNuevaNota(num)}
                      className="p-1 focus:outline-none transition transform hover:scale-110"
                    >
                      <Star className={`w-8 h-8 ${num <= nuevaNota ? 'fill-amber-400 text-amber-400' : 'text-slate-700'}`} />
                    </button>
                  ))}
                </div>
                <span className="text-xs font-bold text-amber-400">{nuevaNota} de 5 Estrellas</span>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Comentario para el grupo:</label>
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
                  Publicar Reseña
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
                <p>Haz clic en tu nombre en la pantalla de bienvenida o en la barra superior antes de marcar películas como vistas o escribir una opinión.</p>
              </div>

              <div className="p-3 bg-slate-800/80 rounded-2xl border border-slate-700 space-y-1">
                <h4 className="font-bold text-rose-300 text-sm">2. Edita o Añade Integrantes</h4>
                <p>Usa el botón <strong>"Gestionar Amigas"</strong> para cambiar avatares, colores, o borrar y añadir amigas al grupo en cualquier momento.</p>
              </div>

              <div className="p-3 bg-slate-800/80 rounded-2xl border border-slate-700 space-y-1">
                <h4 className="font-bold text-amber-300 text-sm">3. Envía el enlace por WhatsApp</h4>
                <p>Copia y envía la dirección URL de esta web a tus amigas. Todas veréis los mismos cambios al instante en tiempo real.</p>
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
        <p>Cine de Amigas • Plataforma totalmente personalizable y sincronizada en tiempo real ✨🎬🍿</p>
      </footer>
      </>
      )}

    </div>
  );
}
