import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Gamepad2 } from 'lucide-react';
import './style.css';
import './game-details.css';

const gameInfo = {
  'Half-Life 2': ['FPS de ficção científica em que Gordon Freeman luta para libertar a humanidade.', 'Steam', 'PC'],
  'Grand Theft Auto VI': ['Aventura de mundo aberto ambientada em Leonida, com Jason e Lucia.', 'PlayStation Store · Xbox Store', 'PS5 · Xbox Series X|S'],
  Minecraft: ['Explore, construa e sobreviva em mundos gerados por blocos.', 'Minecraft.net · Microsoft Store', 'PC · PlayStation · Xbox · Switch'],
  'DOOM (2016)': ['Combate rápido em primeira pessoa contra hordas demoníacas em Marte.', 'Steam', 'PC'],
  'Duke Nukem Forever': ['FPS de ação e humor exagerado estrelado pelo Duke.', 'Steam', 'PC'],
  'Batman: Arkham City': ['Ação e aventura em mundo aberto pela cidade-prisão de Gotham.', 'Steam', 'PC'],
  'The Witcher 3: Wild Hunt': ['RPG de mundo aberto acompanhando Geralt em uma busca por Ciri.', 'Steam · GOG · PlayStation Store · Xbox Store', 'PC · PlayStation · Xbox · Switch'],
  'Sid Meier’s Civilization VI': ['Estratégia por turnos para construir um império e atravessar a história.', 'Steam · Epic Games Store', 'PC · PlayStation · Xbox · Switch'],
  'Forza Horizon 5': ['Corrida em mundo aberto pelas paisagens do México.', 'Steam · Microsoft Store', 'PC · Xbox'],
  'Hollow Knight': ['Aventura de ação metroidvania em um reino subterrâneo desenhado à mão.', 'Steam · GOG · Nintendo eShop', 'PC · PlayStation · Xbox · Switch'],
  'TOEM: A Photo Adventure': ['Aventura relaxante de fotografia em um mundo desenhado à mão.', 'Steam · PlayStation Store · Nintendo eShop', 'PC · PlayStation · Switch'],
};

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
    <footer id="sobre">Demonstração acadêmica • Pagamento simulado • GameShelf</footer>
    {selectedGame && <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setSelectedGame(null); }}><section className="game-modal" role="dialog" aria-modal="true"><button className="modal-close" onClick={() => setSelectedGame(null)} aria-label="Fechar">×</button><img className="game-cover-large" src={selectedGame.image} alt={`Capa de ${selectedGame.titulo}`}/><div className="game-modal-info"><span className="genre">{selectedGame.categoria.nome.toUpperCase()}</span><h2>{selectedGame.titulo}</h2><p>{gameInfo[selectedGame.titulo]?.[0] || `${selectedGame.titulo} — jogo disponível no catálogo GameShelf.`}</p><h3>Onde comprar</h3><p>{gameInfo[selectedGame.titulo]?.[1] || 'Consulte a loja oficial da plataforma.'}</p><small>Disponível em: {gameInfo[selectedGame.titulo]?.[2] || 'Verifique a página da loja'}</small><strong className="average-price">Preço no catálogo: R$ {Number(selectedGame.preco).toFixed(2).replace('.', ',')} (demonstrativo)</strong><button className={`wishlist-button ${wishlist.includes(selectedGame.id) ? 'saved' : ''}`} onClick={() => toggleWishlist(selectedGame.id)}>{wishlist.includes(selectedGame.id) ? '♥ Salvo na lista de desejos' : '♡ Adicionar à lista de desejos'}</button><a className="store-link" href={selectedGame.titulo === 'Minecraft' ? 'https://www.minecraft.net/store/minecraft-java-bedrock-edition-pc' : selectedGame.titulo === 'Grand Theft Auto VI' ? 'https://www.rockstargames.com/VI' : covers[selectedGame.titulo] ? `https://store.steampowered.com/app/${covers[selectedGame.titulo]}` : '#'} target="_blank" rel="noreferrer">Visitar loja ↗</a></div></section></div>}
    {authMode && <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setAuthMode(null); }}><section className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title"><button className="modal-close" onClick={() => setAuthMode(null)} aria-label="Fechar">×</button><div className="eyebrow">GAMESHELF</div><h2 id="auth-title">{authMode === 'cadastro' ? 'Realize seu cadastro' : 'Entre na sua conta'}</h2><form onSubmit={submitAuth}><label htmlFor="email">{authMode === 'cadastro' ? 'Coloque seu email' : 'Insira seu email'}</label><input id="email" type="email" required autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="voce@email.com"/><label htmlFor="password">{authMode === 'cadastro' ? 'Coloque sua senha' : 'Insira sua senha'}</label><input id="password" type="password" required minLength={8} autoComplete={authMode === 'cadastro' ? 'new-password' : 'current-password'} value={password} onChange={event => setPassword(event.target.value)} placeholder="Mínimo de 8 caracteres"/>{authMode === 'cadastro' && <><label htmlFor="confirm-password">Confirme a senha</label><input id="confirm-password" type="password" required minLength={8} autoComplete="new-password" value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} placeholder="Repita sua senha"/></>}{authError && <p className="auth-error" role="alert">{authError}</p>}<button className="auth-submit" type="submit">{authMode === 'cadastro' ? 'Criar conta' : 'Entrar'}</button></form><button className="auth-switch" onClick={() => { setAuthMode(authMode === 'login' ? 'cadastro' : 'login'); setAuthError(''); }}>{authMode === 'login' ? 'Não tem conta? Clique aqui' : 'Já tem conta? Faça login'}</button></section></div>}
    {authMessage && <div className="success-toast" role="status"><span>✓</span>{authMessage}<button onClick={() => { setAuthMessage(''); setAuthMode('login'); }} aria-label="Entrar">Entrar</button><button onClick={() => setAuthMessage('')} aria-label="Fechar">×</button></div>}
  </main>
}

createRoot(document.getElementById('root')).render(<App/>);
