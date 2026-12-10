import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Gamepad2 } from 'lucide-react';
import './style.css';
import './game-details.css';

const covers = {
  'TOEM: A Photo Adventure': '1307580',
  'The Witcher 3: Wild Hunt': '292030',
  'Sid Meier’s Civilization VI': '289070',
  'Forza Horizon 5': '1551360',
  'Hollow Knight': '367520',
  'Half-Life 2': '220',
  'DOOM (2016)': '379720',
  'Duke Nukem Forever': '57900',
  'Batman: Arkham City': '200260',
};
const coverFor = title => title === 'Grand Theft Auto VI'
  ? 'https://www.rockstargames.com/VI/_next/static/media/Official_Cover_Art_landscape.12.uu2irr.2_a.jpg?akim=1&imdensity=1&imwidth=1200'
  : title === 'Minecraft'
    ? '/covers/minecraft-playstation-edition.png'
    : covers[title] ? `https://cdn.akamai.steamstatic.com/steam/apps/${covers[title]}/library_600x900.jpg` : '';

const cheapSharkCache = new Map();
let cheapSharkStores;
let usdBrlRequest;
const cheapSharkTitle = title => ({ 'DOOM (2016)': 'DOOM', 'Batman: Arkham City': 'Batman Arkham City' }[title] || title);
const normalizeTitle = title => title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
async function cheapSharkJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(response.status === 429 ? 'Limite de consultas CheapShark atingido. Tente novamente mais tarde.' : 'Não foi possível carregar ofertas da CheapShark.');
  return response.json();
}
async function getUsdBrlRate() {
  if (!usdBrlRequest) usdBrlRequest = fetch('https://api.frankfurter.dev/v2/rate/usd/brl')
    .then(response => { if (!response.ok) throw new Error(); return response.json(); })
    .then(data => ({ rate: data.rate, date: data.date }))
    .catch(() => { usdBrlRequest = null; throw new Error('Não foi possível obter a cotação USD/BRL.'); });
  return usdBrlRequest;
}
const formatBRL = value => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
async function getCheapSharkGame(title) {
  if (!cheapSharkCache.has(title)) cheapSharkCache.set(title, (async () => {
    const search = cheapSharkTitle(title);
    const results = await cheapSharkJson(`https://www.cheapshark.com/api/1.0/games?title=${encodeURIComponent(search)}&limit=10`);
    const target = normalizeTitle(search);
    const match = results.find(game => normalizeTitle(game.external) === target) || results.find(game => normalizeTitle(game.external).includes(target));
    if (!match) return null;
    const [details, stores, exchange] = await Promise.all([
      cheapSharkJson(`https://www.cheapshark.com/api/1.0/games?id=${encodeURIComponent(match.gameID)}`),
      cheapSharkStores ||= cheapSharkJson('https://www.cheapshark.com/api/1.0/stores'),
      getUsdBrlRate(),
    ]);
    const storeNames = Object.fromEntries(stores.map(store => [store.storeID, store.storeName]));
    const deals = (details.deals || []).map(deal => ({ ...deal, storeName: storeNames[deal.storeID] || 'Loja digital' })).sort((a, b) => Number(a.price) - Number(b.price));
    return { ...details, deals, exchange };
  })().catch(error => { cheapSharkCache.delete(title); throw error; }));
  return cheapSharkCache.get(title);
}

function App() {
  const [filter, setFilter] = useState('Todos');
  const [games, setGames] = useState([]);
  const [categories, setCategories] = useState(['Todos']);
  const [connected, setConnected] = useState(false);
  const [authMode, setAuthMode] = useState(null);
  const [authMessage, setAuthMessage] = useState('');
  const [authError, setAuthError] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [account, setAccount] = useState(null);
  const [selectedGame, setSelectedGame] = useState(null);
  const [priceInfo, setPriceInfo] = useState(null);
  const [priceLoading, setPriceLoading] = useState(false);
  const [priceError, setPriceError] = useState('');
  const [wishlist, setWishlist] = useState(() => JSON.parse(localStorage.getItem('gameshelf-wishlist') || '[]'));
  const [showWishlist, setShowWishlist] = useState(false);
  function toggleWishlist(id) {
    setWishlist(current => {
      const next = current.includes(id) ? current.filter(item => item !== id) : [...current, id];
      localStorage.setItem('gameshelf-wishlist', JSON.stringify(next));
      return next;
    });
  }
  useEffect(() => {
    Promise.all([
      fetch('http://localhost:8080/api/jogos').then(response => { if (!response.ok) throw new Error(); return response.json(); }),
      fetch('http://localhost:8080/api/categorias').then(response => { if (!response.ok) throw new Error(); return response.json(); }),
    ]).then(([items, types]) => {
      setGames(items.map(game => ({ ...game, image: coverFor(game.titulo) })));
      setCategories(['Todos', ...types.map(type => type.nome)]);
      setConnected(true);
    }).catch(() => setConnected(false));
  }, []);
  useEffect(() => {
    if (!selectedGame) return;
    let current = true;
    setPriceInfo(null); setPriceError(''); setPriceLoading(true);
    getCheapSharkGame(selectedGame.titulo).then(info => { if (current) setPriceInfo(info); })
      .catch(error => { if (current) setPriceError(error.message); })
      .finally(() => { if (current) setPriceLoading(false); });
    return () => { current = false; };
  }, [selectedGame?.id]);
  const shown = (filter === 'Todos' ? games : games.filter(game => game.categoria.nome === filter)).filter(game => !showWishlist || wishlist.includes(game.id));
  async function submitAuth(event) {
    event.preventDefault();
    setAuthError('');
    if (authMode === 'cadastro' && password !== confirmPassword) {
      setAuthError('As senhas não conferem.');
      return;
    }
    try {
      const response = await fetch(`http://localhost:8080/api/auth/${authMode}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, senha: password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || data.message || 'Não foi possível concluir.');
      if (authMode === 'cadastro') {
        setAuthMode(null);
        setAuthMessage('Conta criada com sucesso!');
      } else {
        setAccount(data);
        setAuthMode(null);
      }
      setPassword(''); setConfirmPassword('');
    } catch (error) {
      setAuthError(error.message || 'Não foi possível conectar à API.');
    }
  }
  return <main className="shell">
    <header><a className="brand" href="#"><span className="logo"><Gamepad2 size={22}/></span>GameShelf</a><nav><a href="#catalogo">Catálogo</a><a href="#sobre">Sobre o projeto</a><button className="auth-link" onClick={() => setShowWishlist(value => !value)}>♡ Lista de desejos ({wishlist.length})</button><button className="auth-link" onClick={() => { setAuthMode('login'); setAuthError(''); }}>{account ? account.email : 'Cadastrar / Login'}</button></nav><div className="status"><i className={connected ? 'online' : 'offline'}/>{connected ? 'API conectada' : 'API desconectada'}</div></header>
    <section className="intro"><div className="eyebrow">LOJA DIGITAL • PROJETO DE BANCO DE DADOS</div><h1>Descubra seu próximo<br/>jogo favorito.</h1><p>Catálogo carregado da API GameShelf e armazenado no PostgreSQL.</p></section>
    <section id="catalogo"><div className="filters">{categories.map(category => <button className={filter === category ? 'active' : ''} onClick={() => setFilter(category)} key={category}>{category}</button>)}</div><div className="count">{shown.length} jogos disponíveis</div><div className="grid">{shown.map(game => <article className="card game-card" key={game.id} onClick={() => setSelectedGame(game)} tabIndex="0" onKeyDown={event => { if (event.key === 'Enter') setSelectedGame(game); }}><img src={game.image || undefined} alt={game.image ? `Capa de ${game.titulo}` : ''} /><div className="details"><span className="genre">{game.categoria.nome.toUpperCase()}</span><strong>{game.titulo}</strong><span>R$ {Number(game.preco).toFixed(2).replace('.', ',')}</span><small>{game.categoria.nome}</small><b>Disponível</b></div><button className={`heart ${wishlist.includes(game.id) ? 'saved' : ''}`} aria-label="Salvar na lista de desejos" onClick={event => { event.stopPropagation(); toggleWishlist(game.id); }}>{wishlist.includes(game.id) ? '♥' : '♡'}</button></article>)}</div></section>
    <footer id="sobre">Demonstração acadêmica • Ofertas CheapShark convertidas pelo câmbio Frankfurter • Pagamento simulado • GameShelf</footer>
    {selectedGame && <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setSelectedGame(null); }}><section className="game-modal" role="dialog" aria-modal="true"><button className="modal-close" onClick={() => setSelectedGame(null)} aria-label="Fechar">×</button><img className="game-cover-large" src={priceInfo?.info?.thumb || selectedGame.image} alt={`Capa de ${priceInfo?.info?.title || selectedGame.titulo}`}/><div className="game-modal-info"><span className="genre">{selectedGame.categoria.nome.toUpperCase()}</span><h2>{priceInfo?.info?.title || selectedGame.titulo}</h2><small>{priceInfo?.info?.steamAppID ? `Steam App ID: ${priceInfo.info.steamAppID}` : 'Informações e ofertas carregadas da API.'}</small><section className="cheapshark-panel"><h3>Ofertas de PC</h3>{priceLoading && <p>Buscando preços atuais…</p>}{priceError && <p role="status">{priceError}</p>}{!priceLoading && !priceError && priceInfo === null && <p>Nenhuma oferta para PC encontrada.</p>}{priceInfo && <><p className="cheapshark-note">Valores convertidos para reais pela cotação de referência de {priceInfo.exchange.date}.</p>{priceInfo.cheapestPriceEver?.price && <p>Menor preço histórico: {formatBRL(Number(priceInfo.cheapestPriceEver.price) * priceInfo.exchange.rate)}</p>}{priceInfo.deals.length ? <ul className="deal-list">{priceInfo.deals.slice(0, 5).map(deal => <li key={deal.dealID}><span>{deal.storeName}<small>{Number(deal.savings) > 0 ? ` · ${Math.round(Number(deal.savings))}% de desconto` : ''}</small></span><strong>{formatBRL(Number(deal.price) * priceInfo.exchange.rate)}</strong><a href={`https://www.cheapshark.com/redirect?dealID=${encodeURIComponent(deal.dealID)}`} target="_blank" rel="noreferrer">Ver oferta ↗</a></li>)}</ul> : <p>Sem ofertas atuais disponíveis.</p>}</>}</section><button className={`wishlist-button ${wishlist.includes(selectedGame.id) ? 'saved' : ''}`} onClick={() => toggleWishlist(selectedGame.id)}>{wishlist.includes(selectedGame.id) ? '♥ Salvo na lista de desejos' : '♡ Adicionar à lista de desejos'}</button></div></section></div>}
    {authMode && <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setAuthMode(null); }}><section className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title"><button className="modal-close" onClick={() => setAuthMode(null)} aria-label="Fechar">×</button><div className="eyebrow">GAMESHELF</div><h2 id="auth-title">{authMode === 'cadastro' ? 'Realize seu cadastro' : 'Entre na sua conta'}</h2><form onSubmit={submitAuth}><label htmlFor="email">{authMode === 'cadastro' ? 'Coloque seu email' : 'Insira seu email'}</label><input id="email" type="email" required autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="voce@email.com"/><label htmlFor="password">{authMode === 'cadastro' ? 'Coloque sua senha' : 'Insira sua senha'}</label><input id="password" type="password" required minLength={8} autoComplete={authMode === 'cadastro' ? 'new-password' : 'current-password'} value={password} onChange={event => setPassword(event.target.value)} placeholder="Mínimo de 8 caracteres"/>{authMode === 'cadastro' && <><label htmlFor="confirm-password">Confirme a senha</label><input id="confirm-password" type="password" required minLength={8} autoComplete="new-password" value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} placeholder="Repita sua senha"/></>}{authError && <p className="auth-error" role="alert">{authError}</p>}<button className="auth-submit" type="submit">{authMode === 'cadastro' ? 'Criar conta' : 'Entrar'}</button></form><button className="auth-switch" onClick={() => { setAuthMode(authMode === 'login' ? 'cadastro' : 'login'); setAuthError(''); }}>{authMode === 'login' ? 'Não tem conta? Clique aqui' : 'Já tem conta? Faça login'}</button></section></div>}
    {authMessage && <div className="success-toast" role="status"><span>✓</span>{authMessage}<button onClick={() => { setAuthMessage(''); setAuthMode('login'); }} aria-label="Entrar">Entrar</button><button onClick={() => setAuthMessage('')} aria-label="Fechar">×</button></div>}
  </main>
}

createRoot(document.getElementById('root')).render(<App/>);
