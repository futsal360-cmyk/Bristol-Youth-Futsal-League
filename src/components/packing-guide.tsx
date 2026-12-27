import { packingGuideCategories, packingGuideClips } from "@/data/packing-guide";

export function PackingGuide({ app = false }: { app?: boolean }) {
  const clipById = Object.fromEntries(packingGuideClips.map((clip) => [clip.id, clip]));
  const leo = clipById.pd;
  const sam = clipById.pp;
  const remy = clipById.pi;
  const kylesh = clipById.np;

  return (
    <article className={`packing-guide ${app ? "is-app" : "is-web seniors-board youth-pack-card"}`}>
      <div className="packing-guide-top">
        <header className="packing-guide-hero">
          <p className={app ? "player-section-kicker" : "packing-guide-kicker"}>Futsal 360</p>
          <h1>What is Packing?</h1>
          <p>
            Packing measures how many opposition players an action takes out of the game. A pass, dribble or interception
            earns packing points when it leaves defenders behind the ball.
          </p>
        </header>

        <section className="packing-guide-block">
          <h2>Eight packing categories</h2>
          <p>Every packing action sits in one of these groups.</p>
          <ul className="packing-guide-cats">
            {packingGuideCategories.map((category) => (
              <li key={category.id} className={category.tone === "positive" ? "is-positive" : "is-negative"}>
                <span>{category.tone === "positive" ? "Positive" : "Negative"}</span>
                <strong>{category.label.replace(/^(Positive|Negative) /, "")}</strong>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="packing-guide-block">
        <h2>How packing is measured</h2>
        <div className="packing-guide-example">
          <div className="packing-guide-copy">
            <p>
              In this clip, Leo receives the ball with four players in good defensive positions. He dribbles
              away from them and removes three players from the game, so he earns three positive dribbling packing points.
            </p>
          </div>
          {leo ? <PackingClip clip={leo} /> : null}
        </div>
        <div className="packing-guide-example">
          <div className="packing-guide-copy">
            <p>
              Positive packing points can also come from a pass. Sam plays a ball that bypasses three opponents and earns
              three positive passing packing points.
            </p>
            <p>
              Packing scores the receiver as well as the passer. In that same clip, Will receives the ball and earns three
              positive packing points too. Each completed pass can award points to two players. Dribbles and
              interceptions or tackles award points to one player.
            </p>
          </div>
          {sam ? <PackingClip clip={sam} /> : null}
        </div>
        <div className="packing-guide-example">
          <div className="packing-guide-copy">
            <p>
              Remy then wins the ball with a tackle. There are no outfield players between him and the goal, so the action
              is worth four positive interception packing points.
            </p>
          </div>
          {remy ? <PackingClip clip={remy} /> : null}
        </div>
      </section>

      <section className="packing-guide-block">
        <h2>Negative packing</h2>
        <div className="packing-guide-example">
          <div className="packing-guide-copy">
            <p>
              Negative packing points are given when an action such as a shot, dribble or pass is lost and the ball stays
              on the pitch. The count works the same way as positive packing, except it measures how many of our own
              players are bypassed. There are four kinds: negative passing when a pass is misplaced, negative dribbling
              when a dribbler is tackled, negative runners when a player loses the runner they are marking, and negative
              tackling when a tackle is attempted and the duel is lost.
            </p>
            <p>
              In this clip, Kylesh misplaces a pass and the opposition take possession. That turnover is worth
              one negative passing packing point.
            </p>
          </div>
          {kylesh ? <PackingClip clip={kylesh} /> : null}
        </div>
      </section>

      <div className="packing-guide-split">
        <section className="packing-guide-block">
          <h2>Why packing matters</h2>
          <p>
            In futsal, taking even one player out of the game creates a big advantage. Overloads decide most chances.
            Packing shows how well a player creates those overloads, and whether the risks they take are worth it.
          </p>
          <p>
            It scores attacking and defensive players on the same scale, unlike most other stats. Packing numbers
            compared with the opposition have also been a better predictor of the result than expected goals.
          </p>
        </section>

        <section className="packing-guide-block">
          <h2>Action weighting</h2>
          <p>
            We also record what each action led to: a goal, a good shot, a poor shot, keeping the ball, or putting it
            out of play. Alongside the total packing score, every player has a packing weight. The better the actions
            they were involved in, the higher that weight.
          </p>
        </section>
      </div>
    </article>
  );
}

function PackingClip({
  clip,
}: {
  clip: (typeof packingGuideClips)[number];
}) {
  return (
    <figure className="packing-guide-clip">
      <div className="packing-guide-clip-frame">
        <video controls playsInline preload="metadata" poster={clip.poster} width={1280} height={720}>
          <source src={clip.src} type="video/mp4" />
          Your browser does not support this video.
        </video>
      </div>
      <figcaption>
        <em>{clip.category}</em>
        <strong>{clip.title}</strong>
        <span>{clip.caption}</span>
      </figcaption>
    </figure>
  );
}
