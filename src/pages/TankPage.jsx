import { Navigate, useParams } from 'react-router-dom';
import ArticleLayout from '../components/ArticleLayout.jsx';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import Img from '../components/Img.jsx';
import images from '../data/images.json';
import { getFamily, profileUrl, profiles } from '../lib/content.js';
import { usePage } from '../lib/usePage.js';
import NotFound from './NotFound.jsx';

/**
 * /tanks/:slug shows a tank family (e.g. /tanks/leopard-2/) with every variant on one page.
 * A variant's own slug (e.g. /tanks/leopard-2a6/) redirects to its section on the family page.
 */
export default function TankPage() {
  const { slug } = useParams();
  const family = getFamily(slug);
  if (family) return <FamilyPage key={family.id} family={family} />;
  const variant = profiles.find((t) => t.id === slug);
  if (variant) return <Navigate to={profileUrl(variant)} replace />;
  return <NotFound />;
}

const STATUS = {
  'in-service': { label: 'In service', tone: 'ok' },
  upgrading: { label: 'Upgrade under way', tone: 'pending' },
  'on-order': { label: 'On order', tone: 'pending' },
  retired: { label: 'Retired', tone: 'off' },
};

function FamilyPage({ family }) {
  const { name, country, flag, heroImage, firstService, maker, summary, description, notes, sources, members } = family;
  usePage(`${name} family`, summary);

  const toc = [
    { id: 'overview', text: 'Overview', children: [] },
    ...members.map((t) => ({ id: t.id, text: `${t.name} (${t.introduced})`, children: [] })),
    { id: 'sources', text: 'Sources', children: [] },
  ];

  const header = (
    <header className="page-head">
      <div className="container">
        <Breadcrumbs items={[{ to: '/', label: 'Home' }, { to: '/#tanks', label: 'Tanks' }, { label: name }]} />
        <div className="tank-hero">
          <div className="tank-hero__text">
            <p className="origin">
              <Img src={flag} alt="" sizes="28px" className="flag flag--lg" />
              <span>{country}</span>
              <span aria-hidden="true">·</span>
              <span>In service since {firstService}</span>
              <span aria-hidden="true">·</span>
              <span>{members.length} variants</span>
            </p>
            <h1 id="page-title" tabIndex={-1}>
              {name}
            </h1>
            <p className="lead">{summary}</p>
          </div>
          {heroImage && images[heroImage] && (
            <Img
              src={heroImage}
              alt={`A ${name} main battle tank`}
              sizes="(min-width: 1000px) 560px, calc(100vw - 32px)"
              loading="eager"
              fetchPriority="high"
              className="tank-hero__img"
            />
          )}
        </div>
      </div>
    </header>
  );

  return (
    <ArticleLayout header={header} toc={toc}>
      <section aria-labelledby="overview">
        <h2 id="overview">Overview</h2>
        {description.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
        <p className="family-meta">Manufacturer: {maker}</p>
        <p className="family-note">{notes}</p>
      </section>

      {members.map((tank) => (
        <Variant key={tank.id} tank={tank} />
      ))}

      <section aria-labelledby="sources" className="family-sources">
        <h2 id="sources">Sources</h2>
        <ul>
          {sources.map((s) => (
            <li key={s.url}>
              <a href={s.url}>{s.label}</a>
            </li>
          ))}
        </ul>
      </section>
    </ArticleLayout>
  );
}

function Variant({ tank }) {
  const { id, name, country, flag, cardImage, introduced, profile: p } = tank;
  const status = STATUS[p.status] ?? STATUS['in-service'];
  const specs = [
    ['Main gun', p.gun],
    ['Ammunition', p.ammunition],
    ['Penetration (estimate)', p.penetration],
    ['Other weapons', p.secondary],
    ['Armour', p.armour],
    ['Engine and mobility', p.engine],
    ['Crew', p.crew],
  ];
  const ordered = p.status === 'on-order' || p.status === 'upgrading';

  return (
    <section className="variant" aria-labelledby={id}>
      <h2 id={id} className="variant__title">
        {name}
      </h2>
      <p className="variant__meta">
        <span className="origin">
          <Img src={flag} alt="" sizes="22px" className="flag" />
          <span>{country}</span>
        </span>
        <span>Introduced {introduced}</span>
        <span className={`status-badge status-badge--${status.tone}`}>{status.label}</span>
      </p>

      {cardImage && images[cardImage] && (
        <figure className="variant__photo">
          <Img src={cardImage} alt={`The ${name}`} sizes="(min-width: 1000px) 720px, calc(100vw - 32px)" />
        </figure>
      )}

      <p>{p.description}</p>

      <h3 id={`${id}-specs`}>Specifications</h3>
      <dl className="spec-list">
        {specs.map(([label, value]) => (
          <div key={label} className="spec-list__row">
            <dt>{label}</dt>
            <dd>
              {Array.isArray(value) ? (
                <ul>
                  {value.map((v) => (
                    <li key={v}>{v}</li>
                  ))}
                </ul>
              ) : (
                value
              )}
            </dd>
          </div>
        ))}
      </dl>

      <h3 id={`${id}-operators`}>{ordered ? 'Operators and orders' : 'Operators'}</h3>
      {p.operators?.length ? (
        <div className="table-wrap">
          <table className="operators">
            <caption className="visually-hidden">Countries using the {name}</caption>
            <thead>
              <tr>
                <th scope="col">Country</th>
                <th scope="col">Tanks</th>
                <th scope="col">Notes</th>
              </tr>
            </thead>
            <tbody>
              {p.operators.map((o) => (
                <tr key={o.country}>
                  <th scope="row">{o.country}</th>
                  <td>{o.count}</td>
                  <td>{o.note ?? ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p>No longer in service.</p>
      )}
    </section>
  );
}
