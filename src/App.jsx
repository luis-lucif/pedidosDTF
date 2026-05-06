import { useState, useEffect } from 'react';
import { supabase } from './supabase';

const inputBaseStyles = "w-full rounded-[20px] p-4 border border-gray-100 bg-[#EEF2F5] text-gray-700 shadow-[inset_0_2px_4px_rgba(0,0,0,0.1),_7px_7px_15px_rgba(0,0,0,0.1),_-7px_-7px_15px_rgba(255,255,255,1)] transition-all duration-300";
const inputFocusStyles = "focus:outline-none focus:ring-2 focus:ring-cyan-300 focus:shadow-[0_0_15px_-3px_rgba(34,211,238,0.8),_inset_0_2px_4px_rgba(0,0,0,0.1)] focus:border-cyan-200";
const cardStyles = "bg-[#EEF2F5] rounded-[32px] shadow-[20px_20px_60px_#d1d5d9,_-20px_-20px_60px_#ffffff] p-8 border border-gray-100/50 backdrop-blur-sm transition-all duration-500";

// ==========================================
// PANTALLA 1: FORMULARIO DEL CLIENTE
// ==========================================
function ClientForm() {
  const [formData, setFormData] = useState({
    tipo_impresion: 'DTF', producto: '', medidas: '', cantidad: 1, notas: ''
  });
  const [fileDiseno, setFileDiseno] = useState(null);
  const [previewDiseno, setPreviewDiseno] = useState(null);
  const [filePlantilla, setFilePlantilla] = useState(null);
  const [previewPlantilla, setPreviewPlantilla] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false); 
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleImageChange = (e, tipo) => {
    const file = e.target.files[0];
    if (file) {
      const objectUrl = URL.createObjectURL(file);
      if (tipo === 'diseno') { setFileDiseno(file); setPreviewDiseno(objectUrl); } 
      else { setFilePlantilla(file); setPreviewPlantilla(objectUrl); }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fileDiseno) return alert("Por favor, sube la imagen del diseño.");
    setIsSubmitting(true);

    try {
      const disenoExt = fileDiseno.name.split('.').pop();
      const disenoFileName = `diseno-${Date.now()}.${disenoExt}`;
      const { error: disenoError } = await supabase.storage.from('archivos_pedidos').upload(disenoFileName, fileDiseno);
      if (disenoError) throw disenoError;
      const { data: urlDisenoData } = supabase.storage.from('archivos_pedidos').getPublicUrl(disenoFileName);
      
      let plantillaPublicUrl = null;
      if (filePlantilla) {
        const plantillaExt = filePlantilla.name.split('.').pop();
        const plantillaFileName = `plantilla-${Date.now()}.${plantillaExt}`;
        const { error: plantillaError } = await supabase.storage.from('archivos_pedidos').upload(plantillaFileName, filePlantilla);
        if (plantillaError) throw plantillaError;
        const { data: urlPlantillaData } = supabase.storage.from('archivos_pedidos').getPublicUrl(plantillaFileName);
        plantillaPublicUrl = urlPlantillaData.publicUrl;
      }

      const { error: pedidoError } = await supabase.from('pedidos').insert([{
        tipo_impresion: formData.tipo_impresion, producto: formData.producto, medidas: formData.medidas, cantidad: formData.cantidad, notas: formData.notas, imagen_diseno_url: urlDisenoData.publicUrl, imagen_plantilla_url: plantillaPublicUrl
      }]);
      if (pedidoError) throw pedidoError;

      setFormData({ tipo_impresion: 'DTF', producto: '', medidas: '', cantidad: 1, notas: '' });
      setFileDiseno(null); setPreviewDiseno(null); setFilePlantilla(null); setPreviewPlantilla(null);
      setShowSuccessModal(true);
    } catch (error) {
      console.error(error);
      alert("Error al enviar. Intenta nuevamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6">
      <div className={`max-w-md w-full ${cardStyles}`}>
        <div className="text-center mb-8">
          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">NUEVO PEDIDO</h2>
          <p className="text-sm text-gray-600 mt-2">Completa los datos de impresión</p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="relative">
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 ml-4">Tipo</label>
            <div className="relative">
              <select name="tipo_impresion" value={formData.tipo_impresion} onChange={handleChange} className={`${inputBaseStyles} ${inputFocusStyles} appearance-none pr-10`}>
                <option value="DTF">DTF (Textil)</option>
                <option value="UV">UV (Rígidos)</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500"><svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" /></svg></div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 ml-4">Producto destino</label>
            <input type="text" name="producto" placeholder="Ej. Remera..." value={formData.producto} onChange={handleChange} required disabled={isSubmitting} className={`${inputBaseStyles} ${inputFocusStyles} disabled:opacity-50`} />
          </div>

          <div className="flex gap-4">
            <div className="w-2/3"><label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 ml-4">Medidas</label><input type="text" name="medidas" placeholder="20x30 cm" value={formData.medidas} onChange={handleChange} required disabled={isSubmitting} className={`${inputBaseStyles} ${inputFocusStyles} disabled:opacity-50`} /></div>
            <div className="w-1/3"><label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 ml-4">Cant.</label><input type="number" name="cantidad" min="1" value={formData.cantidad} onChange={handleChange} required disabled={isSubmitting} className={`${inputBaseStyles} ${inputFocusStyles} disabled:opacity-50`} /></div>
          </div>

          <div className="bg-[#E6E9EE] p-5 rounded-[24px] shadow-[inset_5px_5px_10px_#d1d5d9,_inset_-5px_-5px_10px_#ffffff] border border-gray-200/50">
            <label className="block text-xs font-bold text-cyan-700 uppercase tracking-wider mb-3 ml-1">Imagen del Diseño</label>
            <div className="flex items-center gap-4 mb-5">
              <input type="file" accept="image/*" required onChange={(e) => handleImageChange(e, 'diseno')} disabled={isSubmitting} className="w-full text-sm text-gray-500 file:mr-2 file:py-2 file:px-6 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-[#333333] file:text-white hover:file:bg-black file:shadow-[2px_2px_5px_rgba(0,0,0,0.2)] file:transition-colors cursor-pointer disabled:opacity-50" />
              {previewDiseno && (<div className="w-16 h-16 shrink-0 rounded-2xl overflow-hidden shadow-[inset_0_2px_5px_rgba(0,0,0,0.2),_2px_2px_5px_rgba(0,0,0,0.1)] border-2 border-white bg-gray-200"><img src={previewDiseno} alt="Preview" className="w-full h-full object-cover" /></div>)}
            </div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 ml-1">Plantilla (Opcional)</label>
            <div className="flex items-center gap-4">
              <input type="file" accept="image/*" onChange={(e) => handleImageChange(e, 'plantilla')} disabled={isSubmitting} className="w-full text-sm text-gray-500 file:mr-2 file:py-2 file:px-6 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-[#D1D9E6] file:text-gray-700 hover:file:bg-[#C1C9D6] file:transition-colors cursor-pointer disabled:opacity-50" />
              {previewPlantilla && (<div className="w-16 h-16 shrink-0 rounded-2xl overflow-hidden shadow-[inset_0_2px_5px_rgba(0,0,0,0.2),_2px_2px_5px_rgba(0,0,0,0.1)] border-2 border-white bg-gray-200"><img src={previewPlantilla} alt="Preview" className="w-full h-full object-cover" /></div>)}
            </div>
          </div>

          <div><label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 ml-4">Notas</label><textarea name="notas" rows="3" placeholder="Detalles adicionales..." value={formData.notas} onChange={handleChange} disabled={isSubmitting} className={`${inputBaseStyles} ${inputFocusStyles} disabled:opacity-50`}></textarea></div>
          <button type="submit" disabled={isSubmitting} className={`w-full flex justify-center py-4 px-4 border border-transparent rounded-full shadow-[7px_7px_15px_rgba(0,0,0,0.1),_0_0_20px_-2px_rgba(34,211,238,0.7)] text-sm font-black text-white bg-[#00D9F7] hover:bg-[#00c5e0] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500 transition-all duration-300 uppercase tracking-wider ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}>{isSubmitting ? 'ENVIANDO ARCHIVOS...' : 'CONFIRMAR PEDIDO'}</button>
        </form>
      </div>

      {showSuccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm transition-all duration-300">
          <div className="bg-[#EEF2F5] rounded-[32px] shadow-[20px_20px_60px_rgba(0,0,0,0.2),_-20px_-20px_60px_rgba(255,255,255,0.8)] p-8 max-w-sm w-full text-center border border-gray-100/50 transform scale-100">
            <div className="mx-auto flex items-center justify-center h-20 w-20 rounded-full bg-[#E6E9EE] shadow-[inset_5px_5px_10px_#d1d5d9,_inset_-5px_-5px_10px_#ffffff] mb-6 text-[#00D9F7]"><svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg></div>
            <h3 className="text-2xl font-black text-gray-800 mb-2 uppercase tracking-wide">¡Pedido Cargado!</h3>
            <p className="text-gray-500 text-sm mb-8">Los archivos se enviaron correctamente.</p>
            <button onClick={() => setShowSuccessModal(false)} className="w-full py-4 px-4 rounded-full shadow-[7px_7px_15px_rgba(0,0,0,0.1),_0_0_20px_-2px_rgba(34,211,238,0.4)] text-sm font-black text-white bg-[#00D9F7] hover:bg-[#00c5e0] transition-all duration-300 uppercase tracking-wider">Nuevo Pedido</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// PANTALLA 2: EL LOGIN DEL ADMIN (¡NUEVO!)
// ==========================================
function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    
    // Le pedimos a Supabase que valide las credenciales
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    
    if (error) {
      setErrorMsg("Credenciales incorrectas.");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6">
      <div className={`max-w-sm w-full ${cardStyles}`}>
        <div className="text-center mb-8">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-[#E6E9EE] shadow-[inset_5px_5px_10px_#d1d5d9,_inset_-5px_-5px_10px_#ffffff] mb-4 text-gray-700">
            🔒
          </div>
          <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">ACCESO PRIVADO</h2>
          <p className="text-xs text-gray-500 mt-2">Solo personal autorizado</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 ml-4">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className={`${inputBaseStyles} ${inputFocusStyles}`} />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 ml-4">Contraseña</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className={`${inputBaseStyles} ${inputFocusStyles}`} />
          </div>

          {errorMsg && <p className="text-red-500 text-xs font-bold text-center mt-2">{errorMsg}</p>}

          <button type="submit" disabled={loading} className={`w-full py-4 px-4 mt-4 rounded-full shadow-[7px_7px_15px_rgba(0,0,0,0.1),_0_0_20px_-2px_rgba(34,211,238,0.7)] text-sm font-black text-white bg-[#333333] hover:bg-black transition-all uppercase tracking-wider ${loading ? 'opacity-70' : ''}`}>
            {loading ? 'Verificando...' : 'INGRESAR AL PANEL'}
          </button>
        </form>
      </div>
    </div>
  );
}

// ==========================================
// PANTALLA 3: PANEL DE ADMINISTRADOR
// ==========================================
function AdminPanel() {
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPedidos();
  }, []);

  const fetchPedidos = async () => {
    const { data, error } = await supabase.from('pedidos').select('*').order('id', { ascending: false }); 
    if (error) console.error("Error cargando pedidos:", error);
    else setPedidos(data);
    setLoading(false);
  };

  const formatearFecha = (fechaIso) => {
    if (!fechaIso) return '';
    const date = new Date(fechaIso);
    return date.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' hs';
  };

  const marcarEntregado = async (id) => {
    const now = new Date().toISOString();
    const { error } = await supabase.from('pedidos').update({ estado: 'entregado', fecha_entrega: now }).eq('id', id);
    if (error) alert("Error al actualizar: " + error.message);
    else setPedidos(pedidos.map(p => p.id === id ? { ...p, estado: 'entregado', fecha_entrega: now } : p));
  };

  const eliminarPedido = async (id) => {
    const confirmar = window.confirm("¿Estás seguro de que quieres eliminar este pedido? No podrás recuperarlo.");
    if (!confirmar) return;
    const { error } = await supabase.from('pedidos').delete().eq('id', id);
    if (error) alert("Error al eliminar: " + error.message);
    else setPedidos(pedidos.filter(p => p.id !== id));
  };

  const cerrarSesion = async () => {
    await supabase.auth.signOut();
  };

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 w-full max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-10 bg-[#EEF2F5] p-6 rounded-[24px] shadow-[10px_10px_20px_#d1d5d9,_-10px_-10px_20px_#ffffff]">
        <h1 className="text-3xl font-black text-gray-800 tracking-tight">⚙️ PANEL DE TRABAJO</h1>
        <div className="flex gap-4">
          <button onClick={fetchPedidos} className="py-2 px-6 rounded-full text-xs font-bold text-white bg-[#333333] hover:bg-black shadow-[2px_2px_5px_rgba(0,0,0,0.2)] transition-colors uppercase tracking-wider">
            Actualizar
          </button>
          {/* NUEVO: Botón para cerrar sesión */}
          <button onClick={cerrarSesion} className="py-2 px-6 rounded-full text-xs font-bold text-red-500 bg-[#EEF2F5] hover:shadow-[inset_2px_2px_5px_rgba(0,0,0,0.1)] transition-all uppercase tracking-wider">
            Salir
          </button>
        </div>
      </div>

      {loading ? (
        <p className="text-center text-gray-500 font-bold mt-20">Cargando pedidos de Supabase...</p>
      ) : pedidos.length === 0 ? (
        <p className="text-center text-gray-500 font-bold mt-20">Aún no hay pedidos registrados.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {pedidos.map((pedido) => (
            <div key={pedido.id} className={`${cardStyles} ${pedido.estado === 'entregado' ? 'opacity-60 grayscale-[30%]' : ''}`}>
              <div className="flex justify-between items-start mb-4">
                <span className={`px-4 py-1 rounded-full text-xs font-black uppercase tracking-wider shadow-[inset_2px_2px_5px_rgba(0,0,0,0.1),_inset_-2px_-2px_5px_rgba(255,255,255,0.7)] ${pedido.tipo_impresion === 'DTF' ? 'bg-cyan-100 text-cyan-800' : 'bg-purple-100 text-purple-800'}`}>
                  {pedido.tipo_impresion}
                </span>
                <span className="text-xs font-bold text-gray-400">ID: #{pedido.id}</span>
              </div>
              <div className="mb-5 bg-[#E6E9EE] p-3 rounded-[16px] shadow-[inset_2px_2px_5px_#d1d5d9,_inset_-2px_-2px_5px_#ffffff] border border-gray-100/50">
                <p className="text-[11px] font-bold text-gray-500 uppercase">Ingreso: <span className="text-gray-800 font-medium normal-case">{formatearFecha(pedido.created_at)}</span></p>
                {pedido.estado === 'entregado' && (
                  <p className="text-[11px] font-bold text-green-600 uppercase mt-1">Entregado: <span className="font-black">{formatearFecha(pedido.fecha_entrega)}</span></p>
                )}
              </div>
              <div className="space-y-2 mb-6">
                <p className="text-sm"><span className="font-bold text-gray-500 uppercase text-xs">Producto:</span> <span className="font-bold text-gray-800 text-lg">{pedido.producto}</span></p>
                <div className="flex gap-4">
                  <p className="text-sm"><span className="font-bold text-gray-500 uppercase text-xs">Medidas:</span> <span className="font-bold text-gray-800">{pedido.medidas}</span></p>
                  <p className="text-sm"><span className="font-bold text-gray-500 uppercase text-xs">Cant:</span> <span className="font-bold text-gray-800">{pedido.cantidad}</span></p>
                </div>
                {pedido.notas && (
                  <div className="bg-[#E6E9EE] p-3 rounded-xl shadow-[inset_2px_2px_5px_#d1d5d9,_inset_-2px_-2px_5px_#ffffff] mt-2">
                    <p className="text-xs text-gray-600 italic">"{pedido.notas}"</p>
                  </div>
                )}
              </div>
              <div className="flex flex-col gap-3">
                <a href={pedido.imagen_diseno_url} target="_blank" rel="noreferrer" className="w-full text-center py-3 px-4 rounded-full shadow-[5px_5px_10px_rgba(0,0,0,0.1),_-5px_-5px_10px_rgba(255,255,255,1)] text-xs font-black text-[#00D9F7] bg-[#EEF2F5] hover:shadow-[inset_2px_2px_5px_rgba(0,0,0,0.1),_inset_-2px_-2px_5px_rgba(255,255,255,1)] transition-all uppercase tracking-wider">
                  📥 Descargar Diseño
                </a>
                {pedido.imagen_plantilla_url && (
                  <a href={pedido.imagen_plantilla_url} target="_blank" rel="noreferrer" className="w-full text-center py-2 px-4 rounded-full shadow-[5px_5px_10px_rgba(0,0,0,0.1),_-5px_-5px_10px_rgba(255,255,255,1)] text-xs font-bold text-gray-500 bg-[#EEF2F5] hover:shadow-[inset_2px_2px_5px_rgba(0,0,0,0.1),_inset_-2px_-2px_5px_rgba(255,255,255,1)] transition-all uppercase tracking-wider">
                    👁️ Ver Plantilla
                  </a>
                )}
                {pedido.estado !== 'entregado' && (
                  <button onClick={() => marcarEntregado(pedido.id)} className="w-full text-center py-3 px-4 rounded-full shadow-[5px_5px_10px_rgba(0,0,0,0.1),_0_0_15px_rgba(16,185,129,0.3)] text-xs font-black text-white bg-[#10B981] hover:bg-[#059669] transition-all uppercase tracking-wider mt-2">
                    ✔️ Marcar Entregado
                  </button>
                )}
                <button onClick={() => eliminarPedido(pedido.id)} className="w-full text-center py-2 px-4 rounded-full shadow-[5px_5px_10px_rgba(0,0,0,0.1),_-5px_-5px_10px_rgba(255,255,255,1)] text-xs font-bold text-red-500 bg-[#EEF2F5] hover:shadow-[inset_2px_2px_5px_rgba(0,0,0,0.1),_inset_-2px_-2px_5px_rgba(255,255,255,1)] hover:text-red-600 transition-all uppercase tracking-wider mt-1">
                  🗑️ Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ==========================================
// EL GUARDIA DE SEGURIDAD (Controla el acceso)
// ==========================================
function AdminAuthWrapper() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Revisamos si ya hay alguien logueado al cargar
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    // Nos quedamos escuchando si el usuario entra o sale
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><p>Cargando seguridad...</p></div>;
  
  // Si no hay sesión, mostramos el Login. Si hay sesión, mostramos el Panel
  if (!session) return <AdminLogin />;
  return <AdminPanel />;
}

// ==========================================
// ENRUTADOR PRINCIPAL
// ==========================================
export default function App() {
  const currentPath = window.location.pathname;
  return (
    <div className="bg-gradient-to-br from-[#FDF2F0] to-[#E6E6FA] min-h-screen">
      {currentPath === '/admin' ? <AdminAuthWrapper /> : <ClientForm />}
    </div>
  );
}

