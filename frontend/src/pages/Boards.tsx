import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import './Boards.css';

// The data lives on this repo's `boards` branch, not in the build, so an update needs no release.
// GitHub caches the file for five minutes.
const BOARDS_URL =
  'https://raw.githubusercontent.com/jemmy8oy-northstar/balenthiran.co.uk/boards/boards.json';

interface Card {
  name: string;
  note?: string;
  stage: string;
}

interface Item extends Card {
  id: string;
  about?: string;
  /** Present on an item with a board of its own. */
  features?: Card[];
}

interface Board {
  id: string;
  name: string;
  /** Stages in display order. One with nothing in it is not shown. */
  stages: string[];
  items: Item[];
}

interface BoardsFile {
  updated: string;
  /** Stages of the board inside an item. */
  featureStages: string[];
  boards: Board[];
}

function Stages<T extends Card>({ stages, cards, to }: {
  stages: string[];
  cards: T[];
  to?: (card: T) => string | undefined;
}) {
  return (
    <div className="boards-stages">
      {stages.map((stage) => {
        const inStage = cards.filter((card) => card.stage === stage);
        if (inStage.length === 0) return null;
        return (
          <section key={stage} aria-label={stage}>
            <h2>
              {stage} <span className="boards-count">{inStage.length}</span>
            </h2>
            <ul>
              {inStage.map((card) => {
                const href = to?.(card);
                const text = (
                  <span>
                    <strong>{card.name}</strong>
                    {card.note && <small>{card.note}</small>}
                  </span>
                );
                return (
                  <li key={card.name}>
                    {href ? (
                      <Link to={href} className="boards-card">
                        {text}
                        <span className="boards-go" aria-hidden="true">›</span>
                      </Link>
                    ) : (
                      <div className="boards-card">{text}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

const Boards: React.FC = () => {
  const { boardId, itemId } = useParams();
  const [file, setFile] = useState<BoardsFile | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const abort = new AbortController();
    fetch(BOARDS_URL, { signal: abort.signal })
      .then((r) => {
        if (!r.ok) throw new Error(`boards.json answered ${r.status}`);
        return r.json() as Promise<BoardsFile>;
      })
      .then(setFile)
      .catch(() => {
        if (!abort.signal.aborted) setFailed(true);
      });
    return () => abort.abort();
  }, []);

  if (!file) {
    return (
      <div className="container boards">
        <h1>What we're working on</h1>
        <p role="status">{failed ? "The boards didn't load. Please try again in a few minutes." : 'Loading…'}</p>
      </div>
    );
  }

  const board = boardId ? file.boards.find((b) => b.id === boardId) : file.boards[0];
  const item = itemId ? board?.items.find((i) => i.id === itemId) : undefined;

  if (!board || (itemId && !item?.features)) {
    return (
      <div className="container boards">
        <h1>What we're working on</h1>
        <p>There's no board here. <Link to="/boards" className="boards-back">See all boards</Link></p>
      </div>
    );
  }

  if (item?.features) {
    return (
      <div className="container boards">
        <Link to={`/boards/${board.id}`} className="boards-back">‹ {board.name}</Link>
        <h1>{item.name}</h1>
        {item.about && <p className="boards-about">{item.about}</p>}
        <Stages stages={file.featureStages} cards={item.features} />
      </div>
    );
  }

  const updated = new Date(file.updated).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/London',
  });
  return (
    <div className="container boards">
      <h1>What we're working on</h1>
      <div className="boards-tabs">
        {file.boards.map((b) => (
          <Link key={b.id} to={`/boards/${b.id}`} aria-current={b === board ? 'page' : undefined}>
            {b.name}
          </Link>
        ))}
      </div>
      <Stages
        stages={board.stages}
        cards={board.items}
        to={(i) => (i.features ? `/boards/${board.id}/${i.id}` : undefined)}
      />
      <p className="boards-updated">Updated {updated}</p>
    </div>
  );
};

export default Boards;
