import { useState, useRef, useMemo, useEffect } from 'react';
import { 
  Shield, 
  Scissors, 
  Ban, 
  Copy, 
  Check, 
  Sparkles, // Ícone novo
  Clock,
  Eraser,
  BarChart3,
  Copyright
} from 'lucide-react';
import { Toaster, toast } from 'sonner';

// Importando sua LOGO (ajustada para .jpg)
import logoImg from './assets/logo.jpg';

// Dados
import subData from './data/subpalavras.json';
import abrevData from './data/abrev.json';
import restritasData from './data/restritas.json';

// ============================================================================
// 🧠 MOTOR DE INTELIGÊNCIA
// ============================================================================

type DictionaryEntry = {
  originalKey: string;
  values: string[];
};
type DictionaryMap = Record<string, DictionaryEntry>;

const levenshtein = (a: string, b: string): number => {
  if (a === b) return 0;
  const alen = a.length, blen = b.length;
  if (alen === 0) return blen;
  if (blen === 0) return alen;
  const row = Array(blen + 1).fill(0).map((_, i) => i);
  for (let i = 0; i < alen; i++) {
    let prev = i + 1;
    const charA = a[i];
    for (let j = 0; j < blen; j++) {
      const cost = charA === b[j] ? 0 : 1;
      const val = Math.min(row[j] + 1, prev + 1, row[j + 1] + cost);
      row[j] = prev;
      prev = val;
    }
    row[blen] = prev;
  }
  return row[blen];
};

const tokenize = (text: string): string[] => text.match(/[\wÀ-ÿ]+|[^\s\wÀ-ÿ]+|\s+/g) || [];
const normalize = (text: string): string => text.normalize('NFD').replace(/[\u0300-\u036f]/g, "").toLowerCase();

const findFuzzyMatch = (word: string, keys: string[]): string | null => {
  const normWord = normalize(word);
  if (keys.includes(normWord)) return normWord;
  if (normWord.length < 4) return null;
  let bestMatch: string | null = null;
  let minDistance = Infinity;
  const threshold = normWord.length > 5 ? 2 : 1;
  for (const key of keys) {
    if (Math.abs(key.length - normWord.length) > threshold) continue;
    const dist = levenshtein(normWord, key);
    if (dist <= threshold && dist < minDistance) {
      minDistance = dist;
      bestMatch = key;
    }
  }
  return bestMatch;
};

// ============================================================================
// ⚛️ COMPONENTE APP
// ============================================================================

function App() {
  const [inputText, setInputText] = useState<string>('');
  const [outputText, setOutputText] = useState<string>('');
  const [stats, setStats] = useState({ changes: 0, type: '' });
  const rotationRefs = useRef<Record<string, number>>({});

  // Limpeza Automática
  useEffect(() => {
    if (outputText) setOutputText('');
  }, [inputText]);

  const dictionaries = useMemo(() => {
    const flatten = (raw: any) => {
      if (!raw["1 Array: Substituições com uma única opção"]) return raw;
      return {
        ...raw["1 Array: Substituições com uma única opção"],
        ...raw["2 Arrays: Substituições com duas opções"],
        ...raw["3 Arrays: Substituições com três opções"]
      };
    };
    const prepare = (data: any) => {
      const flat = flatten(data);
      const map: DictionaryMap = {};
      const rawKeys = Object.keys(flat).sort((a, b) => b.length - a.length);
      rawKeys.forEach(k => {
        const norm = normalize(k);
        const vals = Array.isArray(flat[k]) ? flat[k] : [flat[k]];
        map[norm] = { originalKey: k, values: vals };
      });
      return { map, keys: Object.keys(map) };
    };
    return {
      subs: prepare(subData),
      abrev: prepare(abrevData),
      restr: prepare(restritasData)
    };
  }, []);

  const executeProcessing = (text: string, tipo: 'subs' | 'abrev' | 'restr') => {
    const { map, keys } = dictionaries[tipo];
    let changeCount = 0;

    const tokens = tokenize(text);
    const correctedTokens = tokens.map(token => {
      if (/^\s+$/.test(token) || /^[^\wÀ-ÿ]+$/.test(token)) return token;
      const matchKey = findFuzzyMatch(token, keys);
      if (matchKey && normalize(token) !== matchKey) {
        return map[matchKey].originalKey;
      }
      return token;
    });

    let processed = correctedTokens.join('');

    keys.forEach(normKey => {
      const entry = map[normKey];
      const { originalKey, values } = entry;
      const escapedKey = originalKey.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(?<=^|[^\\wÀ-ÿ])${escapedKey}(?=$|[^\\wÀ-ÿ])`, 'gi');

      if (regex.test(processed)) {
        const rotationId = `${tipo}-${normKey}`;
        const currentIndex = rotationRefs.current[rotationId] || 0;
        const replacement = values[currentIndex % values.length];

        if (values.length > 1) {
          rotationRefs.current[rotationId] = currentIndex + 1;
        }

        const matches = processed.match(regex);
        if (matches) changeCount += matches.length;

        processed = processed.replace(regex, replacement);
      }
    });

    const numMap: Record<string, string> = { '0':'0️⃣','1':'1️⃣','2':'2️⃣','3':'3️⃣','4':'4️⃣','5':'5️⃣','6':'6️⃣','7':'7️⃣','8':'8️⃣','9':'9️⃣' };
    processed = processed.replace(/\d/g, (d) => numMap[d] || d);

    return { processed, changeCount };
  };

  const handleProcessClick = (tipo: 'subs' | 'abrev' | 'restr') => {
    if (!inputText.trim()) {
      toast.error('Digite um texto primeiro!');
      return;
    }
    
    const result = executeProcessing(inputText, tipo);
    
    setOutputText(result.processed);
    setStats({ changes: result.changeCount, type: tipo });

    if (result.changeCount > 0) {
      toast.success(`${result.changeCount} alterações realizadas!`);
    } else if (result.processed !== inputText) {
       toast.success('Formatação aplicada!');
    } else {
      toast.info('Nenhuma alteração necessária.');
    }
  };

  const handleCopy = () => {
    if (!outputText) return toast.warning('Nada para copiar.');
    navigator.clipboard.writeText(outputText);
    toast.success('Copiado!');
  };

  const handleClear = () => {
    setInputText('');
    setOutputText('');
    setStats({ changes: 0, type: '' });
    toast.info('Editor limpo.');
  };

  return (
    <div className="container" style={{ position: 'relative', paddingBottom: '40px' }}>
      <Toaster position="top-center" richColors theme="dark" duration={1500} />

      <header>
        <div style={{display:'flex', alignItems:'center', gap:'15px'}}>
          
          <img 
            src={logoImg} 
            alt="Bem Mais Valor Logo" 
            style={{
              height: '55px',
              width: 'auto',
              borderRadius: '10px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
            }}
          />
          
          <div>
            <h1 style={{margin:0, fontSize:'1.6rem', fontWeight:'800', letterSpacing:'-0.5px', color: 'var(--text)'}}>
              Bem Mais Valor
            </h1>
            <span style={{color:'var(--text-muted)', fontSize:'0.85rem', letterSpacing:'1.5px', fontWeight:'600', textTransform:'uppercase'}}>
              SUITE DE EDIÇÃO INTELIGENTE
            </span>
          </div>
        </div>
        
        <div className="glass-panel" style={{
          padding:'0.5rem 1rem', 
          flexDirection: 'row', 
          alignItems: 'center', 
          gap: '8px',
          fontSize: '0.9rem',
          color: 'var(--text-muted)',
          border: '1px solid rgba(255,255,255,0.05)'
        }}>
           <Clock size={16} />
           {new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
        </div>
      </header>

      <div className="editor-grid">
        {/* ENTRADA */}
        <div className="glass-panel input-panel">
          <div style={{marginBottom:'1rem', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
            <span style={{fontWeight:'600', color:'var(--primary)', letterSpacing:'1px', fontSize:'0.8rem'}}>
              ENTRADA
            </span>
            <div style={{display:'flex', gap:'8px', alignItems:'center'}}>
              {inputText && (
                <button 
                  onClick={handleClear}
                  className="btn"
                  style={{padding: '4px 8px', fontSize:'0.75rem', height: '28px'}}
                >
                  <Eraser size={14} /> Limpar
                </button>
              )}
              <span style={{fontSize:'0.75rem', color:'var(--text-muted)', background:'rgba(255,255,255,0.05)', padding:'4px 10px', borderRadius:'20px'}}>
                {inputText.length} chars
              </span>
            </div>
          </div>
          <textarea 
            placeholder="Cole seu texto aqui..." 
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            spellCheck="false"
          />
        </div>

        {/* SAÍDA */}
        <div className="glass-panel output-panel" style={{position:'relative'}}>
          <div style={{
            marginBottom:'1rem', 
            display:'flex', 
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingBottom: '15px',
            borderBottom: '1px solid var(--glass-border)'
          }}>
            <div style={{display:'flex', gap:'10px', flexWrap: 'wrap'}}>
              <button className="btn primary" onClick={() => handleProcessClick('subs')}>
                <Shield size={16} /> Substituir
              </button>
              <button className="btn" onClick={() => handleProcessClick('abrev')}>
                <Scissors size={16} /> Abreviar
              </button>
              <button className="btn danger" onClick={() => handleProcessClick('restr')}>
                <Ban size={16} /> Restritas
              </button>
            </div>

            {/* Estatísticas */}
            {stats.changes > 0 && (
              <div style={{display:'flex', alignItems:'center', gap:'6px', fontSize:'0.8rem', color:'var(--success)'}}>
                <BarChart3 size={14} />
                <span><b>{stats.changes}</b> alt.</span>
              </div>
            )}
          </div>
          
          <div className="output-area">
            {outputText ? (
              outputText
            ) : (
              <div className="empty-state">
                {/* Ícone de Brilho */}
                <Sparkles size={48} strokeWidth={1.5} />
                <span>Aguardando texto para processar...</span>
              </div>
            )}
          </div>

          <div style={{marginTop:'15px', display:'flex', justifyContent:'flex-end'}}>
             <button 
               className="btn" 
               onClick={handleCopy}
               style={{
                 background: outputText ? 'rgba(16, 185, 129, 0.1)' : '',
                 borderColor: outputText ? 'var(--success)' : '', 
                 color: outputText ? 'var(--success)' : ''
               }}
             >
               {outputText ? <Check size={18} /> : <Copy size={18} />}
               Copiar Resultado
             </button>
          </div>
        </div>
      </div>

      <footer style={{
        marginTop: '30px', 
        borderTop: '1px solid var(--glass-border)', 
        paddingTop: '20px', 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        color: 'var(--text-muted)',
        fontSize: '0.8rem'
      }}>
        <div style={{display:'flex', alignItems:'center', gap:'5px'}}>
          <Copyright size={14} />
          <span>2025 Bem Mais Valor • Todos os direitos reservados.</span>
        </div>
        <div style={{display:'flex', gap:'15px'}}>
          <span>v2.5.2 (Stable)</span>
          <span style={{color: 'var(--success)'}}>● Sistema Online</span>
        </div>
      </footer>
    </div>
  )
}

export default App