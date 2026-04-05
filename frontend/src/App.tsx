import { useState, useEffect } from 'react';
import axios from 'axios';

interface Product {
  id: number;
  name: string;
  price: number | string;
  description: string;
}

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<Product[]>([]);
  const [step, setStep] = useState<'mercado' | 'pagamento' | 'recibo'>('mercado');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [receivedAmount, setReceivedAmount] = useState<string>('');

  // --- TRAVA DE SEGURANÇA: SOMA REATIVA DENTRO DO APP ---
  const totalGeral = cart.reduce((acc, item) => {
    const preco = typeof item.price === 'string' ? parseFloat(item.price.replace(',', '.')) : item.price;
    return acc + (preco || 0);
  }, 0);

  const valorPago = parseFloat(receivedAmount.replace(',', '.')) || 0;
  const trocoCalculado = valorPago > totalGeral ? valorPago - totalGeral : 0;

  useEffect(() => {
    // Busca os produtos e garante que o estado seja atualizado
    const fetchProducts = async () => {
      try {
        const res = await axios.get('http://localhost:3001/produtos');
        if (Array.isArray(res.data)) {
          setProducts(res.data);
        }
      } catch (err) {
        console.error("Erro na API - O servidor pode estar fora do ar:", err);
      }
    };
    fetchProducts();
  }, []);

  const addToCart = (product: Product) => {
    setCart(prevCart => [...prevCart, product]);
  };

  const handleFinishSale = () => {
    window.print();
    setCart([]);
    setStep('mercado');
    setPaymentMethod('');
    setReceivedAmount('');
  };

  return (
    <div className="min-h-screen bg-slate-200 p-4 md:p-8 font-sans text-slate-900">
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #area-cupom, #area-cupom * { visibility: visible; }
          #area-cupom { position: absolute; left: 0; top: 0; width: 100%; border: none !important; }
          .no-print { display: none !important; }
        }
      `}</style>

      {/* TELA 1: MERCADO - VISUAL AZUL ORIGINAL */}
      {step === 'mercado' && (
        <div className="max-w-7xl mx-auto animate-in fade-in duration-500">
          <header className="bg-blue-950 text-white p-6 rounded-t-3xl border-b-4 border-green-500 flex justify-between items-center shadow-2xl">
            <div>
              <h1 className="text-3xl font-black italic tracking-tighter uppercase">PDV EDUARDO</h1>
              <p className="text-[10px] opacity-60 font-bold tracking-widest">SISTEMA OPERACIONAL</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] opacity-60 uppercase font-bold">Total da Venda</p>
              <span className="text-4xl font-mono font-bold text-green-400">R$ {totalGeral.toFixed(2)}</span>
            </div>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-6">
            <div className="lg:col-span-2 space-y-4">
              <input 
                type="text" 
                placeholder="🔍 PESQUISAR PRODUTO..." 
                className="w-full p-5 text-xl rounded-2xl border-none shadow-lg outline-none focus:ring-4 focus:ring-blue-500/20 transition-all"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 max-h-[550px] overflow-y-auto pr-2">
                {products.filter(p => p.name.toLowerCase().includes(search.toLowerCase())).map(p => (
                  <div key={p.id} onClick={() => addToCart(p)} className="bg-white p-5 rounded-2xl border-2 border-transparent hover:border-blue-600 cursor-pointer shadow-sm transition-all flex flex-col justify-between h-40 group hover:scale-[1.02] active:scale-95">
                    <p className="font-bold text-slate-700 uppercase text-sm leading-tight">{p.name}</p>
                    <span className="text-2xl font-black text-blue-950 font-mono">R$ {Number(p.price).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* CARRINHO LATERAL - SEMPRE VISÍVEL */}
            <div className="bg-white p-8 rounded-3xl shadow-2xl flex flex-col h-[600px] sticky top-8 border border-slate-100">
              <h2 className="text-xl font-black mb-6 border-b pb-2 text-slate-400 uppercase italic">🛒 ITENS ({cart.length})</h2>
              <div className="flex-grow space-y-3 overflow-y-auto mb-6 pr-2 custom-scrollbar">
                {cart.map((item, i) => (
                  <div key={i} className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100 animate-in slide-in-from-right-4">
                    <span className="text-[11px] font-bold uppercase w-2/3 truncate">{item.name}</span>
                    <span className="font-bold text-blue-900 font-mono text-sm">R$ {Number(item.price).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t-4 border-double border-slate-100 pt-6">
                <div className="flex justify-between text-3xl font-black mb-6">
                  <span className="text-slate-400">TOTAL</span>
                  <span className="text-blue-700 font-mono">R$ {totalGeral.toFixed(2)}</span>
                </div>
                <button 
                  onClick={() => setStep('pagamento')} 
                  disabled={cart.length === 0}
                  className="w-full bg-blue-700 text-white font-black py-5 rounded-2xl shadow-xl hover:bg-blue-800 disabled:bg-slate-200 disabled:text-slate-400 transition-all active:scale-95 uppercase tracking-widest"
                >
                  PAGAMENTO [F2]
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TELA 2: PAGAMENTO */}
      {step === 'pagamento' && (
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 animate-in zoom-in-95 duration-300">
          <div className="bg-white p-10 rounded-[3rem] shadow-2xl border-2 border-blue-900">
            <h2 className="text-3xl font-black mb-8 text-blue-950 uppercase italic">Método</h2>
            <div className="grid gap-4">
              {['DINHEIRO', 'PIX', 'CARTÃO'].map(method => (
                <button 
                  key={method} 
                  onClick={() => setPaymentMethod(method)} 
                  className={`p-6 rounded-3xl font-black text-xl border-4 transition-all ${paymentMethod === method ? 'border-green-500 bg-green-50 text-green-700 scale-105 shadow-lg' : 'border-slate-100 hover:border-slate-200'}`}
                >
                  {method}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-blue-950 p-10 rounded-[3rem] shadow-2xl text-white">
            <p className="text-sm uppercase font-bold opacity-60">Valor da Venda</p>
            <h3 className="text-6xl font-black text-green-400 mb-8 font-mono tracking-tighter">R$ {totalGeral.toFixed(2)}</h3>
            {paymentMethod === 'DINHEIRO' && (
              <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
                <label className="block text-xs font-bold opacity-60 uppercase tracking-widest">VALOR RECEBIDO</label>
                <input 
                  type="number" 
                  autoFocus
                  className="w-full bg-blue-900 border-2 border-blue-800 p-5 rounded-2xl text-3xl font-black outline-none focus:border-green-500 text-white transition-all font-mono"
                  value={receivedAmount}
                  onChange={(e) => setReceivedAmount(e.target.value)}
                />
                <div className="flex justify-between p-4 bg-blue-900/50 rounded-xl border border-blue-800">
                  <span className="font-bold opacity-70 italic uppercase text-sm">Troco:</span>
                  <span className="text-2xl font-black text-green-400 font-mono">R$ {trocoCalculado.toFixed(2)}</span>
                </div>
              </div>
            )}
            <div className="mt-10 flex gap-4">
              <button onClick={() => setStep('mercado')} className="flex-1 font-bold text-slate-400 hover:text-white transition-colors">VOLTAR</button>
              <button 
                onClick={() => setStep('recibo')} 
                disabled={!paymentMethod || (paymentMethod === 'DINHEIRO' && valorPago < totalGeral)} 
                className="flex-[2] py-5 bg-green-500 text-blue-950 font-black rounded-2xl shadow-xl transition-all active:scale-95 disabled:opacity-30 uppercase tracking-tighter"
              >
                CONFIRMAR VENDA
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TELA 3: CUPOM FISCAL */}
      {step === 'recibo' && (
        <div id="area-cupom" className="max-w-[350px] mx-auto bg-white p-8 border-2 border-slate-300 shadow-2xl font-mono text-slate-900 animate-in fade-in zoom-in-90">
          <div className="text-center border-b-2 border-dashed border-slate-300 pb-4 mb-4">
            <h2 className="text-xl font-black italic">EDUARDO SOLUTIONS</h2>
            <p className="text-[10px] uppercase">{new Date().toLocaleString()}</p>
          </div>
          <div className="space-y-2 text-[11px] mb-6 min-h-[150px]">
            {cart.map((item, i) => (
              <div key={i} className="flex justify-between uppercase leading-tight">
                <span className="w-3/4">{item.name}</span>
                <span>{Number(item.price).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="border-t-4 border-double border-slate-900 pt-4 space-y-1 font-bold">
            <div className="flex justify-between text-xl">
              <span>TOTAL R$</span>
              <span>{totalGeral.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-[11px] pt-2 border-t border-slate-200 mt-2">
              <span>PAGAMENTO:</span>
              <span>{paymentMethod}</span>
            </div>
            {paymentMethod === 'DINHEIRO' && (
              <>
                <div className="flex justify-between text-[11px]">
                  <span>RECEBIDO:</span>
                  <span>{valorPago.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span>TROCO:</span>
                  <span>{trocoCalculado.toFixed(2)}</span>
                </div>
              </>
            )}
          </div>
          <button onClick={handleFinishSale} className="no-print w-full mt-10 bg-blue-950 text-white font-black py-4 rounded-xl hover:bg-slate-800 transition-all uppercase text-xs tracking-widest">FECHAR E IMPRIMIR [F10]</button>
        </div>
      )}
    </div>
  );
}