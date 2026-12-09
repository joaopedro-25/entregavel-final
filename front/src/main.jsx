import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Gamepad2 } from 'lucide-react';
import './style.css';

const games = [
  { title: 'Diablo III', genre: 'RPG', price: '59,90', category: 'RPG', description: 'RPG de ação', image: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co1wyy.jpg' },
  { title: 'Half-Life 2', genre: 'RPG', price: '89,90', category: 'RPG', description: 'FPS de ficção científica', image: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co1rs4.jpg' },
  { title: 'Resident Evil 5', genre: 'ESTRATÉGIA', price: '49,90', category: 'Estratégia', description: 'Tiro em terceira pessoa • survival horror', image: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co1q1f.jpg' },
  { title: 'Grand Theft Auto VI', genre: 'CORRIDA', price: '39,90', category: 'Corrida', description: 'Ação e aventura • mundo aberto', image: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co7v2d.jpg' },
  { title: 'Metal Gear Rising: Revengeance', genre: 'INDIE', price: '24,90', category: 'Indie', description: 'Hack and slash', image: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co1r7e.jpg' },
];
const categories = ['Todos', 'Aventura', 'Corrida', 'Estratégia', 'Indie', 'RPG'];

function App() {
  const [filter, setFilter] = useState('Todos');
  const shown = filter === 'Todos' ? games : games.filter(game => game.category === filter);
  return <main className="shell">
    <header><a className="brand" href="#"><span className="logo"><Gamepad2 size={22}/></span>GameShelf</a><nav><a href="#catalogo">Catálogo</a><a href="#sobre">Sobre o projeto</a></nav><div className="status"><i/>Banco conectado</div></header>
    <section className="intro"><div className="eyebrow">LOJA DIGITAL • PROJETO DE BANCO DE DADOS</div><h1>Descubra seu próximo<br/>jogo favorito.</h1><p>Um catálogo de demonstração conectado ao PostgreSQL. Os jogos e<br className="desktop"/> categorias abaixo são carregados diretamente do banco GameShelf.</p></section>
    <section id="catalogo"><div className="filters">{categories.map(category => <button className={filter === category ? 'active' : ''} onClick={() => setFilter(category)} key={category}>{category}</button>)}</div><div className="count">{shown.length} jogos disponíveis</div><div className="grid">{shown.map(game => <article className="card" key={game.title}><img src={game.image} alt={`Capa de ${game.title}`} /><div className="details"><span className="genre">{game.genre}</span><strong>{game.title}</strong><span>R$ {game.price}</span><small>{game.description}</small><b>Disponível</b></div></article>)}</div></section>
    <footer id="sobre">Demonstração acadêmica • Pagamento simulado • GameShelf</footer>
  </main>
}

createRoot(document.getElementById('root')).render(<App/>);
